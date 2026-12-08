import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { and, asc, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, parts } from "@/db/schema";
import { CART_COOKIE_NAME, createCartSessionId, getCartSessionId } from "@/lib/auth";
import { MAX_CART_LINES, MAX_ITEM_QUANTITY, quantityLimit, type CartLineInput } from "@/lib/cart-policy";
import type { CartItemDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

const id = z.number().int().positive().max(2147483647);
const line = z.object({ partId: id, quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY) });
const selection = z.object({
  action: z.enum(["restore", "save"]),
  items: z.array(line).max(MAX_CART_LINES).refine(lines => new Set(lines.map(l => l.partId)).size === lines.length),
  cartSessionId: z.string().uuid().nullish(),
});

type Operation = { type: "restore" | "save"; items: CartLineInput[] }
  | { type: "add" | "set"; partId: number; quantity: number }
  | { type: "remove"; partId: number } | { type: "clear" } | { type: "read" };
class CartError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function loadCart(reader: Pick<typeof db, "select">, sid: string) {
  const rows = await reader.select({
    id: cartItems.id, quantity: cartItems.quantity, part: {
      id: parts.id, sku: parts.sku, oemNumber: parts.oemNumber, name: parts.name,
      slug: parts.slug, manufacturer: parts.manufacturer, priceTry: parts.priceTry,
      stockQty: parts.stockQty, imageUrl: parts.imageUrl, qualityType: parts.qualityType,
    },
  }).from(cartItems).innerJoin(parts, eq(cartItems.partId, parts.id))
    .where(eq(cartItems.sessionId, sid)).orderBy(asc(cartItems.createdAt), asc(cartItems.id));
  const items: CartItemDTO[] = rows.map(row => ({ ...row, partId: row.part.id,
    lineTotalTry: row.quantity * row.part.priceTry }));
  return { sessionId: sid, items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalTry: items.reduce((sum, item) => sum + item.lineTotalTry, 0) };
}

async function run(request: NextRequest, op: Operation, bodySid?: string | null) {
  let sid = await getCartSessionId(bodySid ?? request.headers.get("x-cart-session"));
  // Recover a legacy cookie-only cart if the browser has no saved lines.
  if (sid && (op.type === "read" || (op.type === "restore" && !op.items.length))) {
    const cookie = await getCartSessionId();
    if (cookie && cookie !== sid) {
      const populated = await db.selectDistinct({ sid: cartItems.sessionId }).from(cartItems)
        .where(inArray(cartItems.sessionId, [sid, cookie]));
      if (!populated.some(row => row.sid === sid) && populated.some(row => row.sid === cookie)) sid = cookie;
    }
  }
  const sessionId = sid ?? createCartSessionId();
  const cart = await db.transaction(async tx => {
    // A response describes one complete committed cart, not just the last write.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${sessionId}, 0))`);
    const owned = eq(cartItems.sessionId, sessionId);
    if (op.type === "save" || op.type === "restore") {
      const ids = op.items.map(item => item.partId);
      const products = ids.length ? await tx.select({ id: parts.id, stock: parts.stockQty })
        .from(parts).where(inArray(parts.id, ids)) : [];
      const stocks = new Map(products.map(p => [p.id, p.stock]));
      if (op.type === "save" && products.length !== ids.length) {
        throw new CartError("Seçtiğiniz parçalardan biri katalogdan kaldırılmış. Sepetinizi kontrol edin.", 409);
      }
      const rows = op.items.filter(item => stocks.has(item.partId)).map(item => ({
        sessionId, partId: item.partId, quantity: Math.min(item.quantity, quantityLimit(stocks.get(item.partId)!)),
      }));
      if (op.type === "save") {
        // Exact quantities make repeated saves idempotent, including removals.
        await tx.delete(cartItems).where(ids.length ? and(owned, notInArray(cartItems.partId, ids)) : owned);
        if (rows.length) await tx.insert(cartItems).values(rows).onConflictDoUpdate({
          target: [cartItems.sessionId, cartItems.partId],
          set: { quantity: sql`excluded.quantity`, updatedAt: new Date() },
        });
      } else if (rows.length) {
        // Restore missing lines only: a reload is not another click on Add.
        await tx.insert(cartItems).values(rows).onConflictDoNothing();
      }
    } else if (op.type === "add" || op.type === "set") {
      const [part] = await tx.select({ stock: parts.stockQty }).from(parts).where(eq(parts.id, op.partId)).limit(1);
      if (!part) throw new CartError("Parça bulunamadı.", 404);
      const cap = quantityLimit(part.stock);
      const qty = Math.min(op.quantity, cap);
      await tx.insert(cartItems).values({ sessionId, partId: op.partId, quantity: qty }).onConflictDoUpdate({
        target: [cartItems.sessionId, cartItems.partId],
        set: { quantity: op.type === "add" ? sql`least(${cap}, ${cartItems.quantity} + ${qty})` : qty, updatedAt: new Date() },
      });
    } else if (op.type === "remove") {
      await tx.delete(cartItems).where(and(owned, eq(cartItems.partId, op.partId)));
    } else if (op.type === "clear") {
      await tx.delete(cartItems).where(owned);
    }
    return loadCart(tx, sessionId);
  });
  const response = NextResponse.json(cart, { status: op.type === "add" ? 201 : 200,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie, X-Cart-Session" } });
  response.cookies.set(CART_COOKIE_NAME, sessionId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return response;
}

async function handle(fn: () => Promise<NextResponse>) {
  try { return await fn(); }
  catch (error) {
    if (error instanceof CartError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json({ error: "Sepet bilgisi geçersiz. Ürünleri ve adetleri kontrol edin." }, { status: 400 });
    }
    console.error("Sepet işlemi başarısız:", error);
    return NextResponse.json({ error: "Sepetinize ulaşılamadı. Lütfen tekrar deneyin." }, { status: 503 });
  }
}

export function GET(request: NextRequest) { return handle(() => run(request, { type: "read" })); }
export function POST(request: NextRequest) { return handle(async () => {
  const raw = await request.json();
  if (raw?.action !== undefined) {
    const data = selection.parse(raw);
    return run(request, { type: data.action, items: data.items }, data.cartSessionId);
  }
  // Existing clients can still issue incremental mutations.
  const data = line.extend({ quantity: line.shape.quantity.default(1) }).parse(raw);
  return run(request, { type: "add", ...data });
}); }
export function PATCH(request: NextRequest) { return handle(async () => {
  const data = line.extend({ quantity: z.number().int().min(0).max(MAX_ITEM_QUANTITY) }).parse(await request.json());
  return run(request, data.quantity ? { type: "set", ...data } : { type: "remove", partId: data.partId });
}); }
export function DELETE(request: NextRequest) { return handle(() => {
  const target = request.nextUrl.searchParams.get("partId");
  return run(request, target === null ? { type: "clear" } : { type: "remove", partId: id.parse(Number(target)) });
}); }
