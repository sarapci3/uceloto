"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Phone,
  Search,
  ShoppingBag,
  X,
  FileSearch,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingContact() {
  const { totalQuantity, setCartOpen, setQuickSearchOpen } = useStore();
  const [desktopOpen, setDesktopOpen] = useState(false);

  return (
    <>
      {/* Desktop Subtle Speed-Dial Widget */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5">
        {desktopOpen && (
          <div className="animate-slide-up flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl w-64">
            <div className="px-2.5 py-1.5 border-b border-slate-100">
              <p className="text-xs font-bold text-slate-900">
                Üçel Oto Hızlı Destek
              </p>
              <p className="text-[11px] text-slate-500">
                Maslak 1. Kısım · Ort. 3 dk dönüş
              </p>
            </div>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16A34A] text-white shrink-0">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-slate-900">WhatsApp Parça Hattı</div>
                <div className="font-mono text-[11px] font-medium text-emerald-700">
                  {SITE.phoneDisplay}
                </div>
              </div>
            </a>
            <a
              href={SITE.phoneHref}
              className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#090B0F] text-white shrink-0">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <div className="text-slate-900">Hemen Ara</div>
                <div className="font-mono text-[11px] font-medium text-slate-500">
                  {SITE.phoneDisplay}
                </div>
              </div>
            </a>
            <Link
              href="/#sasi-sorgu"
              onClick={() => setDesktopOpen(false)}
              className="flex items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-bold text-red-900 hover:bg-red-100 transition"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DC2626] text-white shrink-0">
                <FileSearch className="h-4 w-4" />
              </span>
              <div>
                <div>Şasi (VIN) ile Fiyat Sor</div>
                <div className="text-[11px] font-normal text-red-700">
                  Tüm marka & modeller
                </div>
              </div>
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDesktopOpen((prev) => !prev)}
          className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#16A34A] pl-3.5 pr-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#15803D] active:scale-95"
          aria-expanded={desktopOpen}
          aria-label="Bize hızlı ulaşın"
        >
          {desktopOpen ? (
            <>
              <X className="h-5 w-5" />
              <span>Kapat</span>
            </>
          ) : (
            <>
              <WhatsAppIcon className="h-5 w-5" />
              <span>Parça Sor</span>
            </>
          )}
        </button>
      </div>

      {/* Mobile Sticky Thumb-Friendly Action Dock */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-xl pb-safe shadow-[0_-6px_24px_rgba(9,11,15,0.08)]"
        aria-label="Mobil hızlı erişim"
      >
        <div className="grid grid-cols-4 h-15 px-1.5">
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-700 active:text-[#DC2626]"
          >
            <Search className="h-5 w-5" />
            <span className="text-[10.5px] font-semibold">Sorgula</span>
          </button>

          <a
            href={SITE.phoneHref}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-900 active:text-[#DC2626]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#090B0F] text-white">
              <Phone className="h-3.5 w-3.5" />
            </span>
            <span className="text-[10.5px] font-bold">Hemen Ara</span>
          </a>

          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 text-emerald-700 active:text-emerald-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16A34A] text-white">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            <span className="text-[10.5px] font-bold">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center justify-center gap-0.5 text-slate-700 active:text-[#DC2626]"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5" />
              {totalQuantity > 0 && (
                <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 font-mono text-[10px] font-bold text-white">
                  {totalQuantity}
                </span>
              )}
            </div>
            <span className="text-[10.5px] font-semibold">Sepet</span>
          </button>
        </div>
      </nav>

    </>
  );
}
