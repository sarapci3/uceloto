import { NextRequest, NextResponse } from "next/server";
import { getModelsByBrandSlugOrId } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const brand = searchParams.get("brand")?.trim() || undefined;
    const brandIdRaw = searchParams.get("brandId");
    const brandId = brandIdRaw ? Number(brandIdRaw) : undefined;

    if (!brand && (!brandId || Number.isNaN(brandId))) {
      return NextResponse.json({ models: [] });
    }

    const models = await getModelsByBrandSlugOrId(brand, brandId);
    return NextResponse.json({ models });
  } catch (error) {
    console.error("GET /api/models error:", error);
    return NextResponse.json(
      { error: "Modeller yüklenirken hata oluştu." },
      { status: 500 }
    );
  }
}
