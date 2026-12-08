import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { generateCode } from "@/lib/utils";

export const dynamic = "force-dynamic";

const createInquirySchema = z.object({
  inquiryType: z
    .enum(["part_quote", "vin_lookup", "contact", "callback"])
    .default("part_quote"),
  customerName: z
    .string()
    .trim()
    .min(2, "Lütfen adınızı ve soyadınızı girin.")
    .max(100),
  phone: z
    .string()
    .trim()
    .min(10, "Lütfen geçerli bir telefon numarası girin.")
    .max(25),
  email: z
    .string()
    .trim()
    .email("Geçerli bir e-posta adresi girin.")
    .optional()
    .or(z.literal("")),
  brandName: z.string().trim().max(80).optional().or(z.literal("")),
  modelName: z.string().trim().max(100).optional().or(z.literal("")),
  modelYear: z.string().trim().max(20).optional().or(z.literal("")),
  engineOrPlate: z.string().trim().max(80).optional().or(z.literal("")),
  vinNumber: z.string().trim().max(32).optional().or(z.literal("")),
  oemNumber: z.string().trim().max(60).optional().or(z.literal("")),
  partDescription: z
    .string()
    .trim()
    .min(3, "Lütfen aradığınız parça veya mesajınızı kısaca yazın.")
    .max(1500),
  preferredContact: z.enum(["whatsapp", "phone", "sms"]).default("whatsapp"),
});

export async function GET() {
  const admin = await isAdminAuthenticated();
  if (!admin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const rows = await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt))
      .limit(100);
    return NextResponse.json({ inquiries: rows });
  } catch (error) {
    console.error("GET /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Talepler yüklenirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createInquirySchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Lütfen form alanlarını kontrol edin.";
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const trackingCode = generateCode("UCL");

    const [created] = await db
      .insert(inquiries)
      .values({
        trackingCode,
        inquiryType: d.inquiryType,
        customerName: d.customerName,
        phone: d.phone,
        email: d.email || null,
        brandName: d.brandName || null,
        modelName: d.modelName || null,
        modelYear: d.modelYear || null,
        engineOrPlate: d.engineOrPlate || null,
        vinNumber: d.vinNumber ? d.vinNumber.toUpperCase() : null,
        oemNumber: d.oemNumber ? d.oemNumber.toUpperCase() : null,
        partDescription: d.partDescription,
        preferredContact: d.preferredContact,
        status: "pending",
      })
      .returning({
        id: inquiries.id,
        trackingCode: inquiries.trackingCode,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
      });

    return NextResponse.json({ inquiry: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Talebiniz gönderilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
