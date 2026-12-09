"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Hash,
  Loader2,
  Search,
  Send,
} from "lucide-react";
import type {
  CategoryDTO,
  PartDTO,
  VehicleBrandDTO,
  VehicleModelDTO,
} from "@/lib/types";
import { POPULAR_SEARCHES, buildWhatsAppUrl } from "@/lib/constants";
import { cn, formatPriceTry } from "@/lib/utils";
import { useStore } from "./StoreProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface HeroSearchConsoleProps {
  brands: VehicleBrandDTO[];
  categories: CategoryDTO[];
}

type SearchTab = "vehicle" | "oem" | "vin";

export function HeroSearchConsole({
  brands,
  categories,
}: HeroSearchConsoleProps) {
  const router = useRouter();
  const { setSavedVehicle, showToast } = useStore();

  const [tab, setTab] = useState<SearchTab>("vehicle");

  // Tab 1: Vehicle fitment cascade
  const [brandSlug, setBrandSlug] = useState("");
  const [models, setModels] = useState<VehicleModelDTO[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelSlug, setModelSlug] = useState("");
  const [year, setYear] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [liveCount, setLiveCount] = useState<number | null>(null);

  // Tab 2: OEM / Part Name instant search
  const [oemQuery, setOemQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PartDTO[]>([]);
  const [suggestLoading, setSuggestLoading] = useState(false);

  // Tab 3: Instant VIN / Quick Quote
  const [vinName, setVinName] = useState("");
  const [vinPhone, setVinPhone] = useState("");
  const [vinCode, setVinCode] = useState("");
  const [vinPart, setVinPart] = useState("");
  const [vinSubmitting, setVinSubmitting] = useState(false);
  const [vinCreatedCode, setVinCreatedCode] = useState<string | null>(null);

  // Load models when brand changes
  useEffect(() => {
    setModelSlug("");
    setYear("");
    if (!brandSlug) {
      setModels([]);
      setLiveCount(null);
      return;
    }
    let active = true;
    setModelsLoading(true);
    fetch(`/api/models?brand=${encodeURIComponent(brandSlug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setModels(Array.isArray(data.models) ? data.models : []);
      })
      .catch(() => {
        if (active) setModels([]);
      })
      .finally(() => {
        if (active) setModelsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [brandSlug]);

  // Live count badge when user picks a vehicle/category
  useEffect(() => {
    if (!brandSlug && !categorySlug) {
      setLiveCount(null);
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (brandSlug) params.set("brand", brandSlug);
    if (modelSlug) params.set("model", modelSlug);
    if (year) params.set("year", year);
    if (categorySlug) params.set("category", categorySlug);
    params.set("limit", "1");

    fetch(`/api/parts?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.total === "number") {
          setLiveCount(data.total);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [brandSlug, modelSlug, year, categorySlug]);

  // Available years based on chosen model
  const yearOptions = useMemo(() => {
    const selectedModel = models.find((m) => m.slug === modelSlug);
    const start = selectedModel ? selectedModel.yearStart : 2008;
    const end = selectedModel ? selectedModel.yearEnd : 2026;
    const list: number[] = [];
    for (let y = end; y >= start; y--) list.push(y);
    return list;
  }, [models, modelSlug]);

  // Live OEM/keyword suggestions
  useEffect(() => {
    if (tab !== "oem") return;
    const q = oemQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSuggestLoading(false);
      return;
    }
    const controller = new AbortController();
    setSuggestLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/parts?q=${encodeURIComponent(q)}&limit=5`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(Array.isArray(data.items) ? data.items : []);
        }
      } catch {
        // ignore abort
      } finally {
        setSuggestLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [oemQuery, tab]);

  const handleVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (brandSlug) {
      params.set("brand", brandSlug);
      const bObj = brands.find((b) => b.slug === brandSlug);
      const mObj = models.find((m) => m.slug === modelSlug);
      if (bObj) {
        setSavedVehicle({
          brandSlug: bObj.slug,
          brandName: bObj.name,
          modelSlug: mObj?.slug,
          modelName: mObj?.name,
          year: year ? Number(year) : undefined,
        });
      }
    }
    if (modelSlug) params.set("model", modelSlug);
    if (year) params.set("year", year);
    if (categorySlug) params.set("category", categorySlug);

    const qs = params.toString();
window.location.assign(qs ? `/parcalar?${qs}` : "/parcalar");  };

  const handleOemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = oemQuery.trim();
    router.push(q ? `/parcalar?q=${encodeURIComponent(q)}` : "/parcalar");
  };

  const handleVinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vinSubmitting) return;
    setVinSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: "vin_lookup",
          customerName: vinName,
          phone: vinPhone,
          vinNumber: vinCode,
          partDescription: vinPart,
          preferredContact: "whatsapp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Lütfen tüm alanları doldurun.", "error");
        return;
      }
      setVinCreatedCode(data.inquiry?.trackingCode || "UCL-2026");
      showToast("Parça sorgunuz alındı! Ekibimiz 5 dk içinde dönüş yapacak.");
    } catch {
      showToast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setVinSubmitting(false);
    }
  };

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl border border-white/15 bg-white p-2 sm:p-2.5 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl sm:rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setTab("vehicle")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap",
            tab === "vehicle"
              ? "bg-[#090B0F] text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          <Car className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>Araçtan Bul</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("oem")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap",
            tab === "oem"
              ? "bg-[#090B0F] text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          <Hash className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span className="sm:hidden">OEM / Ad</span>
          <span className="hidden sm:inline">OEM / Parça Kodu</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("vin")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap",
            tab === "vin"
              ? "bg-[#090B0F] text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          <FileSearch className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span className="sm:hidden">Şasi Sor</span>
          <span className="hidden sm:inline">Şasi (VIN) ile Sor</span>
        </button>
      </div>

      {/* Panel Body */}
      <div className="p-3 sm:p-4">
        {tab === "vehicle" && (
          <form onSubmit={handleVehicleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
              {/* Brand */}
              <div className="relative lg:col-span-3">
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-0.5">
                  1. Araç Markası
                </label>
                <div className="relative">
                  <select
                    value={brandSlug}
                    onChange={(e) => setBrandSlug(e.target.value)}
                    aria-label="Araç markası seçin"
                    className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-9 text-sm font-semibold text-slate-900 transition focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100"
                  >
                    <option value="">Tüm Markalar ({brands.length})</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.slug}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Model */}
              <div className="relative lg:col-span-3">
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-0.5">
                  2. Model / Kasa
                </label>
                <div className="relative">
                  <select
                    value={modelSlug}
                    onChange={(e) => setModelSlug(e.target.value)}
                    disabled={!brandSlug || modelsLoading}
                    aria-label="Araç modeli seçin"
                    className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-9 text-sm font-semibold text-slate-900 transition focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {modelsLoading
                        ? "Modeller yükleniyor..."
                        : brandSlug
                          ? "Tüm Modeller"
                          : "Önce marka seçin"}
                    </option>
                    {models.map((m) => (
                      <option key={m.id} value={m.slug}>
                        {m.name} ({m.yearStart}-{m.yearEnd})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Year */}
              <div className="relative lg:col-span-2">
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-0.5">
                  3. Yıl
                </label>
                <div className="relative">
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    aria-label="Model yılı seçin"
                    className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-9 text-sm font-semibold text-slate-900 transition focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100"
                  >
                    <option value="">Tüm Yıllar</option>
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Category */}
              <div className="relative lg:col-span-2">
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-0.5">
                  4. Parça Grubu
                </label>
                <div className="relative">
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    aria-label="Parça grubu seçin"
                    className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-9 text-sm font-semibold text-slate-900 transition focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100"
                  >
                    <option value="">Tümü</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="lg:col-span-2 flex flex-col justify-end">
                <button
                  type="submit"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-sm font-bold text-white shadow-md shadow-red-600/25 transition hover:bg-[#B91C1C] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span>
                    {liveCount !== null ? `Sorgula (${liveCount})` : "Sorgula"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}

        {tab === "oem" && (
          <div className="relative">
            <form
              onSubmit={handleOemSubmit}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={oemQuery}
                  onChange={(e) => setOemQuery(e.target.value)}
                  placeholder="OEM numarası, stok kodu veya parça adı yazın (Örn: 34116858652, Passat triger, W205 far)..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100"
                />
                {suggestLoading && (
                  <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-slate-400" />
                )}
              </div>
              <button
                type="submit"
                className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 text-sm font-bold text-white shadow-md shadow-red-600/25 transition hover:bg-[#B91C1C] cursor-pointer"
              >
                <span>Parça Bul</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Instant Live Dropdown Results */}
            {oemQuery.trim().length >= 2 && (
              <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {suggestions.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {suggestions.map((part) => (
                      <Link
                        key={part.id}
                        href={`/parcalar/${part.slug}`}
                        className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50 transition"
                      >
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F1F2F4] border border-slate-200/70">
                          <Image
                            src={part.imageUrl}
                            alt={part.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {part.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            OEM: {part.oemNumber} · {part.manufacturer}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-extrabold text-slate-950">
                            {formatPriceTry(part.priceTry)}
                          </p>
                          <p className="text-[10.5px] font-semibold text-emerald-600">
                            {part.stockQty > 0 ? "Stokta Var" : "Tedarik"}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : !suggestLoading ? (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-3 py-2.5 text-xs">
                    <span className="text-slate-600">
                      &ldquo;{oemQuery}&rdquo; için çevrimiçi stokta sonuç yok —
                      şasi/özel tedarik ile 5 dk&apos;da fiyat verelim.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setVinPart(oemQuery);
                        setTab("vin");
                      }}
                      className="rounded-lg bg-[#090B0F] px-3 py-1.5 font-bold text-white hover:bg-[#DC2626] whitespace-nowrap cursor-pointer"
                    >
                      Hemen Fiyat İste
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}

        {tab === "vin" && (
          <div>
            {vinCreatedCode ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      Parça Sorgunuz Kaydedildi!
                    </p>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Takip Kodunuz:{" "}
                      <strong className="font-mono">{vinCreatedCode}</strong> —
                      Maslak uzman ekibimiz en kısa sürede dönüş yapacaktır.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  <a
                    href={buildWhatsAppUrl(
                      `Merhaba Üçel Oto, ${vinCreatedCode} kodlu parça talebim için yazıyorum. Şasi/Araç: ${vinCode || "-"}, Parça: ${vinPart}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15803D]"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    WhatsApp&apos;a Aktar
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setVinCreatedCode(null);
                      setVinPart("");
                      setVinCode("");
                    }}
                    className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-900"
                  >
                    Yeni Sorgu
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleVinSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={vinName}
                  onChange={(e) => setVinName(e.target.value)}
                  placeholder="Adınız Soyadınız *"
                  className="lg:col-span-2 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={vinPhone}
                  onChange={(e) => setVinPhone(e.target.value)}
                  placeholder="Telefon (05XX...) *"
                  className="lg:col-span-2 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={vinCode}
                  onChange={(e) => setVinCode(e.target.value.toUpperCase())}
                  placeholder="Şasi (VIN) No veya Araç/Yıl"
                  className="lg:col-span-3 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-xs sm:text-sm font-medium text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={vinPart}
                  onChange={(e) => setVinPart(e.target.value)}
                  placeholder="Aradığınız parça (Örn: Ön sağ far, triger) *"
                  className="lg:col-span-3 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={vinSubmitting}
                  className="lg:col-span-2 flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-4 text-sm font-bold text-white shadow-md shadow-red-600/25 transition hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {vinSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Fiyat İste</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Quick Search Chips */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
            Hızlı:
          </span>
          {POPULAR_SEARCHES.map((item) => (
            <Link
              key={item.label}
              href={`/parcalar?q=${encodeURIComponent(item.query)}`}
              className="whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11.5px] font-medium text-slate-600 transition hover:border-[#DC2626] hover:bg-red-50 hover:text-[#DC2626] shrink-0"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
