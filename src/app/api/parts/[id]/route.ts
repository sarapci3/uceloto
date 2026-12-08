import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { parts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getPartBySlug } from "@/lib/catalog";
import { revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const updatePartSchema = z.object({
  priceTry: z.coerce.number().int().min(10).max(5000000).optional(),
  stockQty: z.coerce.number().int().min(0).max(10000).optional(),
  isFeatured: z.boolean().optional(),
  name: z.string().trim().min(4).max(200).optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const part = await getPartBySlug(id);
    if (!part) {
      return NextResponse.json({ error: "Parça bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ part });
  } catch (error) {
    console.error("GET /api/parts/[id] error:", error);
    return NextResponse.json(
      { error: "Parça bilgisi alınamadı." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await isAdminAuthenticated();
  if (!admin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Geçersiz ID." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updatePartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Geçersiz güncelleme verisi." },
        { status: 400 }
      );
    }

    const updates: Partial<typeof parts.$inferInsert> = {};
    if (parsed.data.priceTry !== undefined) updates.priceTry = parsed.data.priceTry;
    if (parsed.data.stockQty !== undefined) updates.stockQty = parsed.data.stockQty;
    if (parsed.data.isFeatured !== undefined)
      updates.isFeatured = parsed.data.isFeatured;

    if (parsed.data.name !== undefined) {
      updates.name = parsed.data.name;
      const existingRows = await db
        .select()
        .from(parts)
        .where(eq(parts.id, numericId))
        .limit(1);
      const existing = existingRows[0];
      if (existing) {
        updates.searchText = [
          parsed.data.name,
          existing.shortDesc,
          existing.oemNumber,
          existing.oemNormalized,
          existing.crossRefOems,
          existing.sku,
          existing.manufacturer,
        ]
          .filter(Boolean)
          .join(" ");
      }
    }

    const [updated] = await db
      .update(parts)
      .set(updates)
      .where(eq(parts.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Parça bulunamadı." }, { status: 404 });
    }
    revalidateTag("catalog", "max");
    return NextResponse.json({ part: updated });
  } catch (error) {
    console.error("PATCH /api/parts/[id] error:", error);
    return NextResponse.json(
      { error: "Parça güncellenemedi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await isAdminAuthenticated();
  if (!admin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Geçersiz ID." }, { status: 400 });
    }

    const [deleted] = await db
      .delete(parts)
      .where(eq(parts.id, numericId))
      .returning({ id: parts.id });

    if (!deleted) {
      return NextResponse.json({ error: "Parça bulunamadı." }, { status: 404 });
    }
    revalidateTag("catalog", "max");
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error("DELETE /api/parts/[id] error:", error);
    return NextResponse.json(
      { error: "Parça silinemedi." },
      { status: 500 }
    );
  }
}
