"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import type { CategoryDTO, PartDTO } from "@/lib/types";
import { PartCard } from "./PartCard";
import { cn } from "@/lib/utils";

interface FeaturedCatalogProps {
  categories: CategoryDTO[];
  initialParts: PartDTO[];
  totalCatalogParts: number;
}

export function FeaturedCatalog({
  categories,
  initialParts,
  totalCatalogParts,
}: FeaturedCatalogProps) {
  const [activeCat, setActiveCat] = useState<string>("all");
  const [items, setItems] = useState<PartDTO[]>(initialParts);
  const [loading, setLoading] = useState(false);

  const handleSelectCategory = async (slug: string) => {
    setActiveCat(slug);

    if (slug === "all") {
      setItems(initialParts);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `/api/parts?category=${encodeURIComponent(slug)}&limit=8`
      );

      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto box-border w-full min-w-0 max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Başlık ve katalog bağlantısı */}
      <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Stoktan Hemen Teslim
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Öne Çıkan Yedek Parçalar
          </h2>
        </div>

        <Link
          href={
            activeCat === "all"
              ? "/parcalar"
              : `/parcalar?category=${encodeURIComponent(activeCat)}`
          }
          className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm font-bold text-slate-900 transition hover:text-[#DC2626]"
        >
          <span>Tüm Kataloğu İncele ({totalCatalogParts}+ Parça)</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      {/* Yatay kaydırma sadece bu satırda */}
      <div className="no-scrollbar mt-6 w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain pb-1">
        <div className="flex w-max items-center gap-2">
          <button
            type="button"
            aria-pressed={activeCat === "all"}
            onClick={() => handleSelectCategory("all")}
            className={cn(
              "shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm",
              activeCat === "all"
                ? "bg-[#090B0F] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            )}
          >
            Öne Çıkanlar
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCat === cat.slug}
              onClick={() => handleSelectCategory(cat.slug)}
              className={cn(
                "shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm",
                activeCat === cat.slug
                  ? "bg-[#DC2626] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Ürün kartları */}
      <div className="relative mt-6 w-full min-w-0">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-[#F6F7F9]/70 backdrop-blur-[1px]">
            <Loader2 className="h-7 w-7 animate-spin text-[#DC2626]" />
          </div>
        )}

        <div className="grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 [&>*]:min-w-0 [&>*]:max-w-full">
          {items.map((part) => (
            <PartCard key={part.id} part={part} />
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href="/parcalar"
          className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-center text-sm font-bold text-slate-900 shadow-xs transition hover:border-[#090B0F] hover:bg-[#090B0F] hover:text-white sm:px-6"
        >
          <span>Tüm Yedek Parçaları Filtrele &amp; Sorgula</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>
    </section>
  );
}
