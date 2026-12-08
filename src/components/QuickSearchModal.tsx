"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import { POPULAR_SEARCHES } from "@/lib/constants";
import { formatPriceTry } from "@/lib/utils";
import type { PartDTO } from "@/lib/types";

export function QuickSearchModal() {
  const router = useRouter();
  const { quickSearchOpen, setQuickSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PartDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (quickSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [quickSearchOpen]);

  useEffect(() => {
    if (!quickSearchOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/parts?q=${encodeURIComponent(trimmed)}&limit=6`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(Array.isArray(data.items) ? data.items : []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, quickSearchOpen]);

  if (!quickSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setQuickSearchOpen(false);
    router.push(
      trimmed ? `/parcalar?q=${encodeURIComponent(trimmed)}` : "/parcalar"
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı Yedek Parça Arama"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setQuickSearchOpen(false)}
      />

      <div className="animate-slide-up relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b border-slate-100 px-4 sm:px-5 py-3.5"
        >
          <Search className="h-5 w-5 text-[#DC2626] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Parça adı, marka/model veya OEM kodu yazın (Örn: 34116858652, Golf filtre)..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {loading && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400 shrink-0" />
          )}
          <button
            type="button"
            onClick={() => setQuickSearchOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Aramayı kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
          {query.trim().length < 2 ? (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Popüler Sorgulamalar
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setQuickSearchOpen(false);
                      router.push(
                        `/parcalar?q=${encodeURIComponent(item.query)}`
                      );
                    }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#DC2626] hover:bg-red-50 hover:text-[#DC2626] transition"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                <span>Anında Eşleşen Parçalar</span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-[#DC2626] hover:underline normal-case tracking-normal text-xs"
                >
                  Tüm sonuçları gör →
                </button>
              </div>
              {results.map((part) => (
                <Link
                  key={part.id}
                  href={`/parcalar/${part.slug}`}
                  onClick={() => setQuickSearchOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl border border-transparent p-2.5 transition hover:border-slate-200 hover:bg-slate-50"
                >
                  <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F1F2F4] border border-slate-200/70">
                    <Image
                      src={part.imageUrl}
                      alt={part.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {part.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      OEM: {part.oemNumber} · {part.manufacturer}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-slate-950 tabular-nums">
                      {formatPriceTry(part.priceTry)}
                    </p>
                    <p
                      className={`text-[10.5px] font-semibold ${part.stockQty > 0 ? "text-emerald-600" : "text-amber-600"}`}
                    >
                      {part.stockQty > 0 ? "Stokta Var" : "Tedarik"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : !loading ? (
            <div className="py-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                &ldquo;{query}&rdquo; için katalogda doğrudan kayıt bulunamadı.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Depomuzda yüzlerce marka/model parça mevcut. Şasi no ile 5
                dakikada fiyat isteyebilirsiniz.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Link
                  href={`/#sasi-sorgu`}
                  onClick={() => setQuickSearchOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
                >
                  Özel Fiyat Talep Et
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Katalogda Detaylı Ara
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
