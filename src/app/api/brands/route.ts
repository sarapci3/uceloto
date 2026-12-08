import { NextResponse } from "next/server";
import { getAllBrandsWithCounts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const brands = await getAllBrandsWithCounts();
    return NextResponse.json({ brands });
  } catch (error) {
    console.error("GET /api/brands error:", error);
    return NextResponse.json(
      { error: "Markalar yüklenirken hata oluştu." },
      { status: 500 }
    );
  }
}
