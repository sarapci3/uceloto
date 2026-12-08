import { NextResponse } from "next/server";
import { getAllCategoriesWithCounts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await getAllCategoriesWithCounts();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "Kategoriler yüklenirken hata oluştu." },
      { status: 500 }
    );
  }
}
