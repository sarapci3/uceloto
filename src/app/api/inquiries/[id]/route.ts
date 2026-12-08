import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: z.enum(["pending", "quoted", "contacted", "completed"]).optional(),
  quotedPriceTry: z.coerce.number().int().min(0).max(5000000).nullable().optional(),
  adminNote: z.string().trim().max(1000).nullable().optional(),
});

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
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Geçersiz veri." }, { status: 400 });
    }

    const updates: Partial<typeof inquiries.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.quotedPriceTry !== undefined)
      updates.quotedPriceTry = parsed.data.quotedPriceTry;
    if (parsed.data.adminNote !== undefined)
      updates.adminNote = parsed.data.adminNote;

    const [updated] = await db
      .update(inquiries)
      .set(updates)
      .where(eq(inquiries.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Talep bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ inquiry: updated });
  } catch (error) {
    console.error("PATCH /api/inquiries/[id] error:", error);
    return NextResponse.json({ error: "Güncellenemedi." }, { status: 500 });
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
    await db.delete(inquiries).where(eq(inquiries.id, numericId));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/inquiries/[id] error:", error);
    return NextResponse.json({ error: "Silinemedi." }, { status: 500 });
  }
}
