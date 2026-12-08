import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inquiries, orderItems, orders } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .map((p) => (p.length <= 2 ? p : `${p.slice(0, 2)}${"*".repeat(Math.min(4, p.length - 2))}`))
    .join(" ");
}

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase();
    if (!code || code.length < 6) {
      return NextResponse.json(
        { error: "Lütfen geçerli bir takip kodu girin (Örn: UCL-2026-104820)." },
        { status: 400 }
      );
    }

    if (code.startsWith("UCL-")) {
      const rows = await db
        .select()
        .from(inquiries)
        .where(eq(inquiries.trackingCode, code))
        .limit(1);
      const item = rows[0];
      if (!item) {
        return NextResponse.json(
          { error: "Bu kodla eşleşen parça talebi bulunamadı." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        type: "inquiry",
        data: {
          trackingCode: item.trackingCode,
          customerName: maskName(item.customerName),
          brandName: item.brandName,
          modelName: item.modelName,
          modelYear: item.modelYear,
          oemNumber: item.oemNumber,
          partDescription: item.partDescription,
          status: item.status,
          quotedPriceTry: item.quotedPriceTry,
          adminNote: item.adminNote,
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt.toISOString(),
        },
      });
    }

    if (code.startsWith("SIP-")) {
      const rows = await db
        .select()
        .from(orders)
        .where(eq(orders.orderNumber, code))
        .limit(1);
      const order = rows[0];
      if (!order) {
        return NextResponse.json(
          { error: "Bu kodla eşleşen sipariş bulunamadı." },
          { status: 404 }
        );
      }
      const items = await db
        .select({
          partName: orderItems.partName,
          oemNumber: orderItems.oemNumber,
          manufacturer: orderItems.manufacturer,
          quantity: orderItems.quantity,
          unitPriceTry: orderItems.unitPriceTry,
          lineTotalTry: orderItems.lineTotalTry,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      return NextResponse.json({
        type: "order",
        data: {
          orderNumber: order.orderNumber,
          customerName: maskName(order.customerName),
          city: order.city,
          district: order.district,
          deliveryMethod: order.deliveryMethod,
          paymentMethod: order.paymentMethod,
          subtotalTry: order.subtotalTry,
          shippingTry: order.shippingTry,
          totalTry: order.totalTry,
          status: order.status,
          createdAt: order.createdAt.toISOString(),
          items,
        },
      });
    }

    return NextResponse.json(
      { error: "Takip kodu UCL- veya SIP- ile başlamalıdır." },
      { status: 400 }
    );
  } catch (error) {
    console.error("GET /api/track error:", error);
    return NextResponse.json(
      { error: "Sorgulama sırasında bir hata oluştu." },
      { status: 500 }
    );
  }
}
