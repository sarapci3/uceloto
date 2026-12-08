import React from "react";
import type { Metadata } from "next";
import {
  getAllBrandsWithCounts,
  getAllCategoriesWithCounts,
  getDistinctManufacturers,
  searchParts,
} from "@/lib/catalog";
import type { PartSearchFilters } from "@/lib/types";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yedek Parça Sorgula & Tüm Katalog",
  description:
    "Tüm marka ve model araçlar için OEM kodu, araç modeli ve kategoriye göre anında oto yedek parça sorgulama.",
};

interface ParcalarPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickStr(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function ParcalarPage({ searchParams }: ParcalarPageProps) {
  const sp = await searchParams;

  const q = pickStr(sp.q);
  const brand = pickStr(sp.brand);
  const model = pickStr(sp.model);
  const yearStr = pickStr(sp.year);
  const category = pickStr(sp.category);
  const manufacturer = pickStr(sp.manufacturer);
  const quality = pickStr(sp.quality);
  const inStock = pickStr(sp.inStock) === "1" || pickStr(sp.inStock) === "true";
  const sortRaw = pickStr(sp.sort) || "featured";
  const pageRaw = Number(pickStr(sp.page) || "1");

  const allowedSorts = new Set([
    "featured",
    "price_asc",
    "price_desc",
    "stock",
    "newest",
  ]);
  const sort = (
    allowedSorts.has(sortRaw) ? sortRaw : "featured"
  ) as PartSearchFilters["sort"];

  const [brands, categories, manufacturers, result] = await Promise.all([
    getAllBrandsWithCounts(),
    getAllCategoriesWithCounts(),
    getDistinctManufacturers(),
    searchParts({
      q: q || undefined,
      brand: brand || undefined,
      model: model || undefined,
      year: yearStr ? Number(yearStr) : undefined,
      category: category || undefined,
      manufacturer: manufacturer || undefined,
      quality: quality || undefined,
      inStock,
      sort,
      page: Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1,
      limit: 12,
    }),
  ]);

  return (
    <CatalogBrowser
      brands={brands}
      categories={categories}
      manufacturers={manufacturers}
      initialItems={result.items}
      initialTotal={result.total}
      initialPage={result.page}
      initialTotalPages={result.totalPages}
      initialFilters={{
        q,
        brand,
        model,
        year: yearStr,
        category,
        manufacturer,
        quality,
        inStock,
        sort: sort || "featured",
      }}
    />
  );
}
