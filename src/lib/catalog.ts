import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import {
  categories,
  partFitments,
  parts,
  vehicleBrands,
  vehicleModels,
} from "@/db/schema";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lte,
  sql,
  type SQL,
} from "drizzle-orm";
import type {
  CategoryDTO,
  FitmentDTO,
  PartDTO,
  PartSearchFilters,
  VehicleBrandDTO,
  VehicleModelDTO,
} from "./types";
import { normalizeOem } from "./utils";
import { unstable_cache } from "next/cache";

const TR_FOLD_FROM = "ışğüöçâîû";
const TR_FOLD_TO = "isguocaiu";

function normalizeTr(input: string): string {
  return input
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .split("")
    .map((ch) => {
      const idx = TR_FOLD_FROM.indexOf(ch);
      return idx >= 0 ? TR_FOLD_TO[idx] : ch;
    })
    .join("")
    .trim();
}

/** SQL tarafında da Türkçe karakterleri ASCII karşılığına indirger. */
function folded(column: SQL | unknown): SQL {
  return sql`translate(lower(replace(${column}, 'İ', 'i')), 'ışğüöçâîû', 'isguocaiu')`;
}

async function getAllBrandsWithCountsUncached(): Promise<VehicleBrandDTO[]> {
  await ensureDatabaseReady();
  const brandRows = await db
    .select()
    .from(vehicleBrands)
    .orderBy(asc(vehicleBrands.displayOrder), asc(vehicleBrands.name));

  const modelCounts = await db
    .select({
      brandId: vehicleModels.brandId,
      count: sql<number>`count(*)::int`,
    })
    .from(vehicleModels)
    .groupBy(vehicleModels.brandId);

  const partCounts = await db
    .select({
      brandId: partFitments.brandId,
      count: sql<number>`count(distinct ${partFitments.partId})::int`,
    })
    .from(partFitments)
    .groupBy(partFitments.brandId);

  const mMap = new Map(modelCounts.map((r) => [r.brandId, r.count]));
  const pMap = new Map(partCounts.map((r) => [r.brandId, r.count]));

  return brandRows.map((b) => ({
    ...b,
    modelCount: mMap.get(b.id) ?? 0,
    partCount: pMap.get(b.id) ?? 0,
  }));
}

async function getModelsByBrandSlugOrIdUncached(
  brandSlug?: string,
  brandId?: number
): Promise<VehicleModelDTO[]> {
  await ensureDatabaseReady();
  let targetBrandId = brandId;
  if (!targetBrandId && brandSlug) {
    const found = await db
      .select({ id: vehicleBrands.id })
      .from(vehicleBrands)
      .where(eq(vehicleBrands.slug, brandSlug))
      .limit(1);
    targetBrandId = found[0]?.id;
  }
  if (!targetBrandId) return [];

  const rows = await db
    .select()
    .from(vehicleModels)
    .where(eq(vehicleModels.brandId, targetBrandId))
    .orderBy(asc(vehicleModels.name));

  return rows.map((r) => ({
    ...r,
    engines: Array.isArray(r.engines) ? r.engines : [],
  }));
}

async function getAllCategoriesWithCountsUncached(): Promise<CategoryDTO[]> {
  await ensureDatabaseReady();
  const catRows = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.displayOrder));

  const counts = await db
    .select({
      categoryId: parts.categoryId,
      count: sql<number>`count(*)::int`,
    })
    .from(parts)
    .groupBy(parts.categoryId);

  const cMap = new Map(counts.map((c) => [c.categoryId, c.count]));

  return catRows.map((c) => ({
    ...c,
    partCount: cMap.get(c.id) ?? 0,
  }));
}

async function getDistinctManufacturersUncached(): Promise<
  { name: string; count: number }[]
> {
  await ensureDatabaseReady();
  const rows = await db
    .select({
      name: parts.manufacturer,
      count: sql<number>`count(*)::int`,
    })
    .from(parts)
    .groupBy(parts.manufacturer)
    .orderBy(asc(parts.manufacturer));
  return rows;
}

async function hydrateParts(
  rawRows: Array<{
    part: typeof parts.$inferSelect;
    categoryName: string;
    categorySlug: string;
  }>
): Promise<PartDTO[]> {
  if (rawRows.length === 0) return [];
  const partIds = rawRows.map((r) => r.part.id);

  const fitmentRows = await db
    .select({
      id: partFitments.id,
      partId: partFitments.partId,
      brandId: vehicleBrands.id,
      brandName: vehicleBrands.name,
      brandSlug: vehicleBrands.slug,
      modelId: vehicleModels.id,
      modelName: vehicleModels.name,
      modelSlug: vehicleModels.slug,
      chassisCode: vehicleModels.chassisCode,
      yearStart: partFitments.yearStart,
      yearEnd: partFitments.yearEnd,
      engineSpec: partFitments.engineSpec,
    })
    .from(partFitments)
    .innerJoin(vehicleBrands, eq(partFitments.brandId, vehicleBrands.id))
    .innerJoin(vehicleModels, eq(partFitments.modelId, vehicleModels.id))
    .where(inArray(partFitments.partId, partIds))
    .orderBy(asc(vehicleBrands.displayOrder), asc(vehicleModels.name));

  const fitMap = new Map<number, FitmentDTO[]>();
  for (const f of fitmentRows) {
    const list = fitMap.get(f.partId) ?? [];
    list.push({
      id: f.id,
      brandId: f.brandId,
      brandName: f.brandName,
      brandSlug: f.brandSlug,
      modelId: f.modelId,
      modelName: f.modelName,
      modelSlug: f.modelSlug,
      chassisCode: f.chassisCode,
      yearStart: f.yearStart,
      yearEnd: f.yearEnd,
      engineSpec: f.engineSpec,
    });
    fitMap.set(f.partId, list);
  }

  return rawRows.map(({ part, categoryName, categorySlug }) => ({
    id: part.id,
    sku: part.sku,
    oemNumber: part.oemNumber,
    crossRefOems: part.crossRefOems,
    name: part.name,
    slug: part.slug,
    shortDesc: part.shortDesc,
    description: part.description,
    specsJson: part.specsJson ?? {},
    categoryId: part.categoryId,
    categoryName,
    categorySlug,
    manufacturer: part.manufacturer,
    qualityType: part.qualityType,
    priceTry: part.priceTry,
    compareAtPriceTry: part.compareAtPriceTry,
    stockQty: part.stockQty,
    warrantyMonths: part.warrantyMonths,
    imageUrl: part.imageUrl,
    isFeatured: part.isFeatured,
    isBestSeller: part.isBestSeller,
    fitments: fitMap.get(part.id) ?? [],
    createdAt: part.createdAt.toISOString(),
  }));
}

async function searchPartsUncached(filters: PartSearchFilters): Promise<{
  items: PartDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  await ensureDatabaseReady();
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, Math.max(1, filters.limit ?? 16));
  const conditions: SQL[] = [];

  if (filters.category && filters.category !== "all") {
    conditions.push(eq(categories.slug, filters.category));
  }
  if (filters.manufacturer) {
    conditions.push(eq(parts.manufacturer, filters.manufacturer));
  }
  if (filters.quality) {
    conditions.push(eq(parts.qualityType, filters.quality));
  }
  if (filters.inStock) {
    conditions.push(gte(parts.stockQty, 1));
  }
  if (filters.featured) {
    conditions.push(eq(parts.isFeatured, true));
  }
  if (typeof filters.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    conditions.push(gte(parts.priceTry, filters.minPrice));
  }
  if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    conditions.push(lte(parts.priceTry, filters.maxPrice));
  }

  // Fitment filters (brand / model / year)
  if (filters.brand || filters.model || filters.year) {
    const fitConds: SQL[] = [];
    if (filters.brand) {
      fitConds.push(eq(vehicleBrands.slug, filters.brand));
    }
    if (filters.model) {
      fitConds.push(eq(vehicleModels.slug, filters.model));
    }
    if (filters.year && !Number.isNaN(filters.year)) {
      fitConds.push(lte(partFitments.yearStart, filters.year));
      fitConds.push(gte(partFitments.yearEnd, filters.year));
    }

    const matchingPartRows = await db
      .selectDistinct({ partId: partFitments.partId })
      .from(partFitments)
      .innerJoin(vehicleBrands, eq(partFitments.brandId, vehicleBrands.id))
      .innerJoin(vehicleModels, eq(partFitments.modelId, vehicleModels.id))
      .where(and(...fitConds));

    const matchedIds = matchingPartRows.map((r) => r.partId);
    if (matchedIds.length === 0) {
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
    conditions.push(inArray(parts.id, matchedIds));
  }

  // Smart multi-token Turkish + OEM search
  const rawQuery = filters.q?.trim();
  if (rawQuery) {
    const tokens = rawQuery
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .slice(0, 6);

    for (const token of tokens) {
      const likePattern = `%${normalizeTr(token)}%`;
      conditions.push(
        sql`${folded(parts.searchText)} LIKE ${likePattern}`
      );
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const countRes = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(parts)
    .innerJoin(categories, eq(parts.categoryId, categories.id))
    .where(whereClause);

  const total = countRes[0]?.total ?? 0;
  if (total === 0) {
    return { items: [], total: 0, page, limit, totalPages: 0 };
  }

  let orderByClauses;
  switch (filters.sort) {
    case "price_asc":
      orderByClauses = [asc(parts.priceTry), asc(parts.id)];
      break;
    case "price_desc":
      orderByClauses = [desc(parts.priceTry), asc(parts.id)];
      break;
    case "stock":
      orderByClauses = [desc(parts.stockQty), desc(parts.isFeatured)];
      break;
    case "newest":
      orderByClauses = [desc(parts.createdAt), desc(parts.id)];
      break;
    default:
      orderByClauses = [
        desc(parts.isFeatured),
        desc(parts.isBestSeller),
        asc(parts.id),
      ];
  }

  const rows = await db
    .select({
      part: parts,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(parts)
    .innerJoin(categories, eq(parts.categoryId, categories.id))
    .where(whereClause)
    .orderBy(...orderByClauses)
    .limit(limit)
    .offset((page - 1) * limit);

  const items = await hydrateParts(rows);
  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

async function getPartBySlugUncached(slug: string): Promise<PartDTO | null> {
  await ensureDatabaseReady();
  const rows = await db
    .select({
      part: parts,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(parts)
    .innerJoin(categories, eq(parts.categoryId, categories.id))
    .where(eq(parts.slug, slug))
    .limit(1);

  if (rows.length === 0) return null;
  const hydrated = await hydrateParts(rows);
  return hydrated[0] ?? null;
}

export async function getRelatedParts(
  part: PartDTO,
  limit = 4
): Promise<PartDTO[]> {
  return getRelatedPartsCached(part.categoryId, part.id, limit);
}

const getRelatedPartsCached = unstable_cache(
  async (
    categoryId: number,
    excludePartId: number,
    limit: number
  ): Promise<PartDTO[]> => {
    await ensureDatabaseReady();
  const rows = await db
    .select({
      part: parts,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(parts)
    .innerJoin(categories, eq(parts.categoryId, categories.id))
    .where(
      and(
        eq(parts.categoryId, categoryId),
        sql`${parts.id} != ${excludePartId}`
      )
    )
    .orderBy(desc(parts.isFeatured), desc(parts.stockQty))
    .limit(limit);

    return hydrateParts(rows);
  },
  ["catalog-related"],
  { revalidate: 300, tags: ["catalog"] }
);

async function getCatalogStatsUncached(): Promise<{
  totalParts: number;
  totalBrands: number;
  totalModels: number;
  totalInStockUnits: number;
}> {
  await ensureDatabaseReady();
  const [pRes, bRes, mRes] = await Promise.all([
    db
      .select({
        count: sql<number>`count(*)::int`,
        units: sql<number>`coalesce(sum(${parts.stockQty}), 0)::int`,
      })
      .from(parts),
    db.select({ count: sql<number>`count(*)::int` }).from(vehicleBrands),
    db.select({ count: sql<number>`count(*)::int` }).from(vehicleModels),
  ]);

  return {
    totalParts: pRes[0]?.count ?? 0,
    totalBrands: bRes[0]?.count ?? 0,
    totalModels: mRes[0]?.count ?? 0,
    totalInStockUnits: pRes[0]?.units ?? 0,
  };
}

/*
 * Önbellekli herkese açık API.
 * Katalog verisi nadiren değişir; tekrar eden ziyaretlerde veritabanına
 * gitmeden Data Cache'ten servis edilir. Yönetim paneli veya sipariş ile
 * veri değiştiğinde ilgili route'lar revalidateTag("catalog") çağırır.
 */
export const getAllBrandsWithCounts = unstable_cache(
  getAllBrandsWithCountsUncached,
  ["catalog-brands"],
  { revalidate: 300, tags: ["catalog"] }
);

export const getModelsByBrandSlugOrId = unstable_cache(
  getModelsByBrandSlugOrIdUncached,
  ["catalog-models"],
  { revalidate: 300, tags: ["catalog"] }
);

export const getAllCategoriesWithCounts = unstable_cache(
  getAllCategoriesWithCountsUncached,
  ["catalog-categories"],
  { revalidate: 300, tags: ["catalog"] }
);

export const getDistinctManufacturers = unstable_cache(
  getDistinctManufacturersUncached,
  ["catalog-manufacturers"],
  { revalidate: 300, tags: ["catalog"] }
);

export const searchParts = unstable_cache(
  searchPartsUncached,
  ["catalog-search"],
  { revalidate: 120, tags: ["catalog"] }
);

export const getPartBySlug = unstable_cache(
  getPartBySlugUncached,
  ["catalog-part"],
  { revalidate: 120, tags: ["catalog"] }
);

export const getCatalogStats = unstable_cache(
  getCatalogStatsUncached,
  ["catalog-stats"],
  { revalidate: 300, tags: ["catalog"] }
);
