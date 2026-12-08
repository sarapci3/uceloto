import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { cartItems, orderItems, orders, parts } from "@/db/schema";
import { desc, eq, inArray, sql } from "drizzle-orm";
import {
  CART_COOKIE_NAME,
  createCartSessionId,
  getCartSessionId,
  isAdminAuthenticated,
  isValidCartSessionId,
} from "@/lib/auth";
import { PAYMENT_METHODS, canPayWith } from "@/lib/payments";
import { revalidateTag } from "next/cache";
import { MAX_CART_LINES, MAX_ITEM_QUANTITY, quantityLimit } from "@/lib/cart-policy";
import { SITE } from "@/lib/constants";
import { generateCode } from "@/lib/utils";

export const dynamic = "force-dynamic";

const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Ad Soyad alanı zorunludur.")
    .max(100),
  phone: z
    .string()
    .trim()
    .min(10, "Geçerli bir telefon numarası girin.")
    .max(25),
  email: z
    .string()
    .trim()
    .email("Geçerli bir e-posta adresi girin.")
    .optional()
    .or(z.literal("")),
  city: z.string().trim().min(2).max(60).default("İstanbul"),
  district: z.string().trim().min(2).max(80).default("Sarıyer / Maslak"),
  address: z.string().trim().max(400).optional().default(""),
  deliveryMethod: z
    .enum(["cargo", "store_pickup", "moto_courier"])
    .default("cargo"),
  paymentMethod: z
    .enum(PAYMENT_METHODS, { error: "Bu ödeme yöntemi kullanılamıyor. Lütfen geçerli bir yöntem seçin." })
    .default("bank_transfer"),
  vehicleNote: z.string().trim().max(300).optional().or(z.literal("")),
  // Kullanıcının ekranda gördüğü sepetin güvenli kopyası. Fiyatlar sunucuda
  // tekrar okunur; bu alan yalnızca sepet/oturum kaybolduğunda devreye girer.
  items: z
    .array(
      z.object({
        partId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1).max(MAX_ITEM_QUANTITY),
      })
    )
    .min(1)
    .max(MAX_CART_LINES)
    .optional(),
});

type CartLine = {
  cartId: number;
  partId: number;
  name: string;
  oemNumber: string;
  manufacturer: string;
  priceTry: number;
  stockQty: number;
  quantity: number;
};

export async function GET() {
  const admin = await isAdminAuthenticated();
  if (!admin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const orderRows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(100);

    const ids = orderRows.map((o) => o.id);
    const items =
      ids.length > 0
        ? await db
            .select()
            .from(orderItems)
            .where(inArray(orderItems.orderId, ids))
        : [];

    const itemMap = new Map<number, typeof items>();
    for (const item of items) {
      const list = itemMap.get(item.orderId) ?? [];
      list.push(item);
      itemMap.set(item.orderId, list);
    }

    return NextResponse.json({
      orders: orderRows.map((o) => ({
        ...o,
        items: itemMap.get(o.id) ?? [],
      })),
    });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Siparişler yüklenemedi." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Lütfen teslimat bilgilerini kontrol edin.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const d = parsed.data;
    if (!canPayWith(d.paymentMethod, d.deliveryMethod)) {
      return NextResponse.json({ error: "Mağazada ödeme yalnızca mağazadan teslim için kullanılabilir." }, { status: 400 });
    }

    // Ekranda görünen sepetin kopyasını tekilleştir (aynı parça birden fazla
    // kez gönderilirse adetleri birleştir). Fiyat bilgisi istemciden ASLA
    // alınmaz; sunucuda veritabanından okunur.
    const snapshotMap = new Map<number, number>();
    for (const item of d.items ?? []) {
      snapshotMap.set(
        item.partId,
        Math.min(MAX_ITEM_QUANTITY, (snapshotMap.get(item.partId) ?? 0) + item.quantity)
      );
    }
    const snapshot = Array.from(snapshotMap.entries()).map(
      ([partId, quantity]) => ({ partId, quantity })
    );

    const bodyToken =
      typeof body?.cartSessionId === "string"
        ? body.cartSessionId
        : undefined;
    const headerToken = request.headers.get("x-cart-session") || undefined;
    const preferredToken = await getCartSessionId(bodyToken ?? headerToken);
    const cookieToken = await getCartSessionId();

    // Öncelik sırası: body token, header token, çözümlenen token, çerez.
    // Aynı kullanıcıda birden fazla sepet kalmışsa ilk dolu sepeti seç.
    const candidates = Array.from(
      new Set(
        [
          bodyToken,
          headerToken,
          preferredToken ?? undefined,
          cookieToken ?? undefined,
        ].filter(isValidCartSessionId)
      )
    );

    // An explicit checkout selection belongs to its browser cart, never a different cookie's cart.
    let sessionId: string | null = snapshot.length ? (candidates[0] ?? null) : null;
    for (const candidate of sessionId ? [] : candidates) {
      const existing = await db
        .select({ id: cartItems.id })
        .from(cartItems)
        .where(eq(cartItems.sessionId, candidate))
        .limit(1);
      if (existing.length > 0) {
        sessionId = candidate;
        break;
      }
    }
    if (!sessionId) {
      // Oturum bulundu ama sepet boş; yine de ekrandaki sepetle sipariş
      // oluşturabilmek için geçerli bir oturum kullan.
      sessionId = candidates[0] ?? createCartSessionId();
    }

    if (candidates.length === 0 && snapshot.length === 0) {
      return NextResponse.json(
        { error: "Sepetiniz boş. Lütfen önce parça ekleyin." },
        { status: 400 }
      );
    }
    if (d.deliveryMethod !== "store_pickup" && d.address.trim().length < 8) {
      return NextResponse.json(
        { error: "Kargo veya kurye teslimatı için lütfen açık adresinizi girin." },
        { status: 400 }
      );
    }

    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${sessionId}, 0))`);
      const dbRows: CartLine[] = await tx
        .select({
          cartId: cartItems.id,
          partId: parts.id,
          name: parts.name,
          oemNumber: parts.oemNumber,
          manufacturer: parts.manufacturer,
          priceTry: parts.priceTry,
          stockQty: parts.stockQty,
          quantity: cartItems.quantity,
        })
        .from(cartItems)
        .innerJoin(parts, eq(cartItems.partId, parts.id))
        .where(eq(cartItems.sessionId, sessionId));

      let rows: CartLine[] = dbRows;

      // İstemciden gelen sepet kopyası varsa siparişi ekranda görünen
      // ürünlerden oluştur. Bu, çerez/oturum kaynaklı sepet kayıplarını
      // ortadan kaldırır; tüm fiyat/stok bilgileri DB'den okunur.
      if (snapshot.length > 0) {
        const ids = snapshot.map((i) => i.partId);
        const partRows = await tx
          .select()
          .from(parts)
          .where(inArray(parts.id, ids)).orderBy(parts.id).for("update");
        const partMap = new Map(partRows.map((p) => [p.id, p]));
        if (snapshot.some((i) => !partMap.has(i.partId))) {
          throw new Error("MISSING_PART");
        }
        rows = snapshot.map((item) => {
          const p = partMap.get(item.partId)!;
          return {
            cartId: 0,
            partId: p.id,
            name: p.name,
            oemNumber: p.oemNumber,
            manufacturer: p.manufacturer,
            priceTry: p.priceTry,
            stockQty: p.stockQty,
            quantity: item.quantity,
          };
        });
      }

      if (rows.length === 0) {
        throw new Error("EMPTY_CART");
      }

      for (const r of rows) {
        // Stokta olmayan parçalar "sipariş üzerine" satılır; stoklu ürünlerde
        // mevcut adedin üzerinde sipariş kabul edilmez.
        if (r.quantity > quantityLimit(r.stockQty)) {
          throw new Error(`LOW_STOCK:${r.name}`);
        }
      }

      const subtotalTry = rows.reduce(
        (sum, r) => sum + r.priceTry * r.quantity,
        0
      );

      let shippingTry = 0;
      if (d.deliveryMethod === "store_pickup") {
        shippingTry = 0;
      } else if (d.deliveryMethod === "moto_courier") {
        shippingTry = SITE.motoCourierFee;
      } else {
        shippingTry =
          subtotalTry >= SITE.freeShippingThreshold
            ? 0
            : SITE.standardShippingFee;
      }

      const totalTry = subtotalTry + shippingTry;
      const orderNumber = generateCode("SIP");

      const finalAddress =
        d.deliveryMethod === "store_pickup"
          ? `Mağazadan Teslim — ${SITE.address}`
          : d.address.trim();

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          customerName: d.customerName,
          phone: d.phone,
          email: d.email || null,
          city: d.deliveryMethod === "store_pickup" ? "İstanbul" : d.city,
          district:
            d.deliveryMethod === "store_pickup"
              ? "Sarıyer / Maslak"
              : d.district,
          address: finalAddress,
          deliveryMethod: d.deliveryMethod,
          paymentMethod: d.paymentMethod,
          vehicleNote: d.vehicleNote || null,
          subtotalTry,
          shippingTry,
          totalTry,
          status: "new",
        })
        .returning();

      for (const r of rows) {
        await tx.insert(orderItems).values({
          orderId: createdOrder.id,
          partId: r.partId,
          partName: r.name,
          oemNumber: r.oemNumber,
          manufacturer: r.manufacturer,
          unitPriceTry: r.priceTry,
          quantity: r.quantity,
          lineTotalTry: r.priceTry * r.quantity,
        });

        await tx
          .update(parts)
          .set({
            stockQty: sql`greatest(0, ${parts.stockQty} - ${r.quantity})`,
          })
          .where(eq(parts.id, r.partId));
      }

      await tx.delete(cartItems).where(eq(cartItems.sessionId, sessionId));

      return {
        order: createdOrder,
        items: rows.map((r) => ({
          partName: r.name,
          oemNumber: r.oemNumber,
          manufacturer: r.manufacturer,
          unitPriceTry: r.priceTry,
          quantity: r.quantity,
          lineTotalTry: r.priceTry * r.quantity,
        })),
      };
    });

    revalidateTag("catalog", "max");
    const response = NextResponse.json(result, { status: 201 });
    if (sessionId) {
      response.cookies.set(CART_COOKIE_NAME, sessionId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return response;
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "EMPTY_CART") {
        return NextResponse.json(
          { error: "Sepetinizde ürün bulunamadı." },
          { status: 400 }
        );
      }
      if (error.message === "MISSING_PART") {
        return NextResponse.json(
          {
            error:
              "Sepetinizdeki bazı parçalar artık mevcut değil. Lütfen sepetinizi güncelleyip tekrar deneyin.",
          },
          { status: 409 }
        );
      }
      if (error.message.startsWith("LOW_STOCK:")) {
        const name = error.message.slice("LOW_STOCK:".length);
        return NextResponse.json(
          { error: `"${name}" için yeterli stok bulunmamaktadır.` },
          { status: 409 }
        );
      }
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Sipariş oluşturulurken hata oluştu." },
      { status: 500 }
    );
  }
}
