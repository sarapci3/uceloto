"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { VehicleBrandDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

const REGIONS = [
  "Tümü",
  "Türk",
  "Alman",
  "Avrupa",
  "Fransız",
  "İtalyan",
  "Japon",
  "Kore",
  "Çin",
  "Amerikan",
];

interface BrandDirectoryProps {
  brands: VehicleBrandDTO[];
}

export function BrandDirectory({ brands }: BrandDirectoryProps) {
  const [region, setRegion] = useState("Tümü");

  const filtered = useMemo(() => {
    if (region === "Tümü") return brands;
    return brands.filter((b) => b.originRegion === region);
  }, [brands, region]);

  return (
    <section
      id="markalar"
      className="scroll-mt-20 border-y border-slate-200 bg-white py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
              Tüm Marka & Model Araçlar
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Aracınızın Markasını Seçin
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 max-w-xl">
              Avrupa, Japon, Kore ve Amerikan tüm binek, SUV ve hafif ticari
              markaların orijinal & eşdeğer yedek parçaları Üçel Oto stoklarında.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer shrink-0",
                  region === r
                    ? "bg-[#090B0F] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.map((brand) => (
            <Link
              key={brand.id}
              href={`/parcalar?brand=${encodeURIComponent(brand.slug)}`}
              className="group relative flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-[#F9FAFB] p-3.5 transition-all hover:border-[#DC2626]/60 hover:bg-white hover:shadow-md"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-extrabold tracking-tight text-white shadow-xs transition-transform group-hover:scale-105"
                style={{ backgroundColor: brand.accentColor }}
              >
                {brand.monogram}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 group-hover:text-[#DC2626] transition-colors">
                  {brand.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {brand.modelCount ?? 0} model · {brand.partCount ?? 0} parça
                </p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-[#DC2626] transition-colors shrink-0 absolute top-2.5 right-2.5" />
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-4 text-xs sm:text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">
              Listede göremediğiniz bir marka mı var?
            </strong>{" "}
            Togg, Chery, Alfa Romeo, Jeep, Mini, Subaru, Mitsubishi, Tesla ve
            tüm ticari araçlar için şasi no ile aynı gün tedarik yapıyoruz.
          </p>
          <a
            href="#sasi-sorgu"
            className="shrink-0 font-bold text-[#DC2626] hover:underline whitespace-nowrap"
          >
            Özel Parça Sor →
          </a>
        </div>
      </div>
    </section>
  );
}
