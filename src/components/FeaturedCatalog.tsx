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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Stoktan Hemen Teslim
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            Öne Çıkan Yedek Parçalar
          </h2>
        </div>
        <Link
          href={
            activeCat === "all"
              ? "/parcalar"
              : `/parcalar?category=${encodeURIComponent(activeCat)}`
          }
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-[#DC2626] transition whitespace-nowrap"
        >
          <span>Tüm Kataloğu İncele ({totalCatalogParts}+ Parça)</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer shrink-0",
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
            onClick={() => handleSelectCategory(cat.slug)}
            className={cn(
              "whitespace-nowrap rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0",
              activeCat === cat.slug
                ? "bg-[#DC2626] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            )}
          >
            {cat.shortName}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="relative mt-6">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-[#F6F7F9]/70 backdrop-blur-[1px]">
            <Loader2 className="h-7 w-7 animate-spin text-[#DC2626]" />
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((part) => (
            <PartCard key={part.id} part={part} />
          ))}
        </div>
      </div>

      {/* Bottom CTA for mobile & desktop */}
      <div className="mt-8 flex justify-center">
        <Link
          href="/parcalar"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-xs transition hover:border-[#090B0F] hover:bg-[#090B0F] hover:text-white"
        >
          <span>Tüm Yedek Parçaları Filtrele & Sorgula</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
