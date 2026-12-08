import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { categories, partFitments, parts, vehicleModels } from "@/db/schema";
import { eq } from "drizzle-orm";
import { searchParts } from "@/lib/catalog";
import { revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { normalizeOem, slugifyTr } from "@/lib/utils";
import type { PartSearchFilters } from "@/lib/types";

export const dynamic = "force-dynamic";

const createPartSchema = z.object({
  sku: z.string().trim().min(3).max(40),
  oemNumber: z.string().trim().min(3).max(60),
  crossRefOems: z.string().trim().max(250).optional().default(""),
  name: z.string().trim().min(4).max(200),
  shortDesc: z.string().trim().min(4).max(300),
  description: z.string().trim().min(4).max(2000).optional(),
  categoryId: z.coerce.number().int().positive(),
  manufacturer: z.string().trim().min(2).max(80),
  qualityType: z
    .enum(["Orijinal OEM", "A+ Eşdeğer", "Performans"])
    .default("Orijinal OEM"),
  priceTry: z.coerce.number().int().min(10).max(5000000),
  compareAtPriceTry: z.coerce.number().int().positive().nullable().optional(),
  stockQty: z.coerce.number().int().min(0).max(10000),
  warrantyMonths: z.coerce.number().int().min(0).max(60).default(24),
  isFeatured: z.boolean().optional().default(false),
  modelId: z.coerce.number().int().positive().optional(),
  yearStart: z.coerce.number().int().min(1980).max(2027).optional(),
  yearEnd: z.coerce.number().int().min(1980).max(2027).optional(),
  engineSpec: z.string().trim().max(100).optional().default("Tüm Motorlar"),
});

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const sortRaw = sp.get("sort");
    const allowedSort = new Set([
      "featured",
      "price_asc",
      "price_desc",
      "stock",
      "newest",
    ]);

    const yearRaw = sp.get("year");
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const pageRaw = sp.get("page");
    const limitRaw = sp.get("limit");

    const filters: PartSearchFilters = {
      q: sp.get("q") || undefined,
      brand: sp.get("brand") || undefined,
      model: sp.get("model") || undefined,
      year: yearRaw ? Number(yearRaw) : undefined,
      category: sp.get("category") || undefined,
      manufacturer: sp.get("manufacturer") || undefined,
      quality: sp.get("quality") || undefined,
      inStock: sp.get("inStock") === "1" || sp.get("inStock") === "true",
      featured: sp.get("featured") === "1" || sp.get("featured") === "true",
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort:
        sortRaw && allowedSort.has(sortRaw)
          ? (sortRaw as PartSearchFilters["sort"])
          : "featured",
      page: pageRaw ? Number(pageRaw) : 1,
      limit: limitRaw ? Number(limitRaw) : 16,
    };

    const result = await searchParts(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/parts error:", error);
    return NextResponse.json(
      { error: "Parçalar sorgulanırken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await isAdminAuthenticated();
  if (!admin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createPartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Geçersiz parça verisi.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const catRow = await db
      .select()
      .from(categories)
      .where(eq(categories.id, data.categoryId))
      .limit(1);

    const cat = catRow[0];
    if (!cat) {
      return NextResponse.json(
        { error: "Seçilen kategori bulunamadı." },
        { status: 400 }
      );
    }

    const slug = `${slugifyTr(data.name)}-${slugifyTr(data.sku)}`;

    const [created] = await db
      .insert(parts)
      .values({
        sku: data.sku.toUpperCase(),
        oemNumber: data.oemNumber.toUpperCase(),
        oemNormalized: normalizeOem(data.oemNumber),
        crossRefOems: data.crossRefOems,
        name: data.name,
        slug,
        shortDesc: data.shortDesc,
        description: data.description || data.shortDesc,
        searchText: [
          data.name,
          data.shortDesc,
          data.oemNumber,
          normalizeOem(data.oemNumber),
          data.crossRefOems,
          normalizeOem(data.crossRefOems),
          data.sku,
          data.manufacturer,
          cat.name,
        ]
          .filter(Boolean)
          .join(" "),
        specsJson: {
          Üretici: data.manufacturer,
          Kalite: data.qualityType,
          Garanti: `${data.warrantyMonths} Ay`,
        },
        categoryId: cat.id,
        manufacturer: data.manufacturer,
        qualityType: data.qualityType,
        priceTry: data.priceTry,
        compareAtPriceTry: data.compareAtPriceTry ?? null,
        stockQty: data.stockQty,
        warrantyMonths: data.warrantyMonths,
        imageUrl: cat.imageUrl,
        isFeatured: data.isFeatured,
      })
      .returning();

    if (created && data.modelId) {
      const mRows = await db
        .select()
        .from(vehicleModels)
        .where(eq(vehicleModels.id, data.modelId))
        .limit(1);
      const m = mRows[0];
      if (m) {
        await db.insert(partFitments).values({
          partId: created.id,
          brandId: m.brandId,
          modelId: m.id,
          yearStart: data.yearStart ?? m.yearStart,
          yearEnd: data.yearEnd ?? m.yearEnd,
          engineSpec: data.engineSpec || "Tüm Motorlar",
        });
      }
    }

    revalidateTag("catalog", "max");
    return NextResponse.json({ part: created }, { status: 201 });
  } catch (error: unknown) {
    const pgErr = error as { code?: string; cause?: { code?: string } };
    const code = pgErr?.code || pgErr?.cause?.code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "Bu SKU kodu ile kayıtlı bir parça zaten mevcut." },
        { status: 409 }
      );
    }
    console.error("POST /api/parts error:", error);
    return NextResponse.json(
      { error: "Parça eklenirken hata oluştu." },
      { status: 500 }
    );
  }
}
