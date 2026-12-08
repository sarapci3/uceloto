"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Cog, Loader2, ShoppingBag } from "lucide-react";
import type { PartDTO } from "@/lib/types";
import { computeDiscountPercent, formatPriceTry, cn } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/constants";
import { useStore } from "./StoreProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface PartCardProps {
  part: PartDTO;
}

export function PartCard({ part }: PartCardProps) {
  const { addToCart, savedVehicle } = useStore();
  const [adding, setAdding] = useState(false);
  const [imgError, setImgError] = useState(false);

  const discount = computeDiscountPercent(part.priceTry, part.compareAtPriceTry);
  const inStock = part.stockQty > 0;
  const lowStock = inStock && part.stockQty <= 4;

  const fitsSavedVehicle =
    savedVehicle &&
    part.fitments.some((f) => {
      if (f.brandSlug !== savedVehicle.brandSlug) return false;
      if (savedVehicle.modelSlug && f.modelSlug !== savedVehicle.modelSlug)
        return false;
      if (
        savedVehicle.year &&
        (savedVehicle.year < f.yearStart || savedVehicle.year > f.yearEnd)
      )
        return false;
      return true;
    });

  const primaryFitment = part.fitments[0];
  const extraFitCount = Math.max(0, part.fitments.length - 1);

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    await addToCart(part.id, 1, true);
    setAdding(false);
  };

  const whatsappMsg = `Merhaba Üçel Oto (uceloto.com), "${part.name}" (OEM: ${part.oemNumber}, Stok Kodu: ${part.sku}, Fiyat: ${formatPriceTry(part.priceTry)}) hakkında uyumluluk ve stok bilgisi almak istiyorum.`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_32px_rgba(9,11,15,0.07)]">
      {/* Studio Image Container */}
      <Link
        href={`/parcalar/${part.slug}`}
        className="relative aspect-[3/2] w-full overflow-hidden bg-[#F1F2F4]"
      >
        {imgError ? (
          <div
            className="flex h-full w-full items-center justify-center bg-[#F1F2F4]"
            role="img"
            aria-label={part.name}
          >
            <Cog className="h-12 w-12 text-slate-300" />
          </div>
        ) : (
          <Image
            src={part.imageUrl}
            alt={part.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        )}

        {/* Top-left quality/discount pill */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-[10.5px] font-bold tracking-tight backdrop-blur-sm",
              part.qualityType === "Performans"
                ? "bg-[#090B0F]/90 text-white"
                : part.qualityType === "Orijinal OEM"
                  ? "bg-white/95 text-slate-900 border border-slate-200/80"
                  : "bg-slate-800/85 text-white"
            )}
          >
            {part.qualityType}
          </span>
          {discount && (
            <span className="rounded-md bg-[#DC2626] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-white">
              -%{discount}
            </span>
          )}
        </div>

        {/* Saved vehicle fitment badge */}
        {fitsSavedVehicle && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
            <CheckCircle2 className="h-3 w-3" />
            <span>Aracınıza Uyumlu</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Manufacturer + Stock indicator */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-slate-500 truncate">
            {part.manufacturer}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0",
              !inStock
                ? "text-amber-600"
                : lowStock
                  ? "text-amber-600"
                  : "text-emerald-600"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                !inStock
                  ? "bg-amber-500"
                  : lowStock
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              )}
            />
            {!inStock
              ? "Tedarik"
              : lowStock
                ? `Son ${part.stockQty}`
                : "Stokta"}
          </span>
        </div>

        {/* Title */}
        <Link
          href={`/parcalar/${part.slug}`}
          className="mt-1.5 line-clamp-2 text-[13.5px] sm:text-sm font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#DC2626]"
        >
          {part.name}
        </Link>

        {/* OEM & Fitment summary */}
        <div className="mt-2 mb-3.5 space-y-1">
          <p className="font-mono text-[11px] text-slate-500 truncate">
            OEM: <span className="font-semibold text-slate-700">{part.oemNumber}</span>
          </p>
          {primaryFitment && (
            <p className="text-[11.5px] text-slate-500 truncate">
              {primaryFitment.brandName} {primaryFitment.modelName}
              {extraFitCount > 0 && (
                <span className="ml-1 font-semibold text-slate-700">
                  +{extraFitCount} model
                </span>
              )}
            </p>
          )}
        </div>

        {/* Price + Action Row */}
        <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {part.compareAtPriceTry && part.compareAtPriceTry > part.priceTry && (
              <p className="font-mono text-[11px] text-slate-400 line-through tabular-nums leading-none mb-0.5">
                {formatPriceTry(part.compareAtPriceTry)}
              </p>
            )}
            <p className="font-mono text-base sm:text-lg font-extrabold text-slate-950 tabular-nums leading-none">
              {formatPriceTry(part.priceTry)}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={buildWhatsAppUrl(whatsappMsg)}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp ile bu parçayı sor"
              aria-label="WhatsApp ile bu parçayı sor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-[#16A34A] hover:text-white hover:border-[#16A34A]"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleAdd}
              aria-label={`${part.name}: sepete ekle`}
              disabled={adding}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#090B0F] px-3 text-xs font-bold text-white transition whitespace-nowrap cursor-pointer hover:bg-[#DC2626] active:scale-[0.98] disabled:opacity-60"
            >
              {adding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShoppingBag className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {inStock ? "Ekle" : "Siparişle"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
