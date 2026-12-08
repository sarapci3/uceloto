"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  Send,
  X,
  CheckCircle2,
  Car,
} from "lucide-react";
import type {
  CategoryDTO,
  PartDTO,
  VehicleBrandDTO,
  VehicleModelDTO,
} from "@/lib/types";
import { PartCard } from "./PartCard";
import { useStore } from "./StoreProvider";
import { buildWhatsAppUrl } from "@/lib/constants";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { cn } from "@/lib/utils";

function pageWindow(current: number, total: number): Array<number | "…"> {
  const set = new Set<number>([1, total, current - 1, current, current + 1]);
  const nums = Array.from(set)
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const out: Array<number | "…"> = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

interface CatalogBrowserProps {
  brands: VehicleBrandDTO[];
  categories: CategoryDTO[];
  manufacturers: { name: string; count: number }[];
  initialItems: PartDTO[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  initialFilters: {
    q: string;
    brand: string;
    model: string;
    year: string;
    category: string;
    manufacturer: string;
    quality: string;
    inStock: boolean;
    sort: string;
  };
}

export function CatalogBrowser({
  brands,
  categories,
  manufacturers,
  initialItems,
  initialTotal,
  initialPage,
  initialTotalPages,
  initialFilters,
}: CatalogBrowserProps) {
  const router = useRouter();
  const { setSavedVehicle, showToast } = useStore();

  const [q, setQ] = useState(initialFilters.q);
  const [brand, setBrand] = useState(initialFilters.brand);
  const [model, setModel] = useState(initialFilters.model);
  const [year, setYear] = useState(initialFilters.year);
  const [category, setCategory] = useState(initialFilters.category);
  const [manufacturer, setManufacturer] = useState(initialFilters.manufacturer);
  const [quality, setQuality] = useState(initialFilters.quality);
  const [inStock, setInStock] = useState(initialFilters.inStock);
  const [sort, setSort] = useState(initialFilters.sort || "featured");

  const [models, setModels] = useState<VehicleModelDTO[]>([]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync local filter UI if server props change via navigation
  useEffect(() => {
    setQ(initialFilters.q);
    setBrand(initialFilters.brand);
    setModel(initialFilters.model);
    setYear(initialFilters.year);
    setCategory(initialFilters.category);
    setManufacturer(initialFilters.manufacturer);
    setQuality(initialFilters.quality);
    setInStock(initialFilters.inStock);
    setSort(initialFilters.sort || "featured");
  }, [initialFilters]);

  // Load models whenever brand changes
  useEffect(() => {
    if (!brand) {
      setModels([]);
      return;
    }
    let active = true;
    fetch(`/api/models?brand=${encodeURIComponent(brand)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setModels(Array.isArray(data.models) ? data.models : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [brand]);

  const yearOptions = useMemo(() => {
    const m = models.find((x) => x.slug === model);
    const start = m ? m.yearStart : 2008;
    const end = m ? m.yearEnd : 2026;
    const arr: number[] = [];
    for (let y = end; y >= start; y--) arr.push(y);
    return arr;
  }, [models, model]);

  const pushFilters = (overrides: Partial<typeof initialFilters> & { page?: number }) => {
    const next = {
      q: overrides.q ?? q,
      brand: overrides.brand ?? brand,
      model: overrides.model ?? model,
      year: overrides.year ?? year,
      category: overrides.category ?? category,
      manufacturer: overrides.manufacturer ?? manufacturer,
      quality: overrides.quality ?? quality,
      inStock: overrides.inStock ?? inStock,
      sort: overrides.sort ?? sort,
      page: overrides.page ?? 1,
    };
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.brand) params.set("brand", next.brand);
    if (next.model) params.set("model", next.model);
    if (next.year) params.set("year", next.year);
    if (next.category) params.set("category", next.category);
    if (next.manufacturer) params.set("manufacturer", next.manufacturer);
    if (next.quality) params.set("quality", next.quality);
    if (next.inStock) params.set("inStock", "1");
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));

    const qs = params.toString();
    router.push(qs ? `/parcalar?${qs}` : "/parcalar");
  };

  const resetAll = () => {
    setQ("");
    setBrand("");
    setModel("");
    setYear("");
    setCategory("");
    setManufacturer("");
    setQuality("");
    setInStock(false);
    setSort("featured");
    router.push("/parcalar");
  };

  const activeFilterCount = [
    q.trim(),
    brand,
    model,
    year,
    category,
    manufacturer,
    quality,
    inStock ? "1" : "",
  ].filter(Boolean).length;

  const selectedBrandObj = brands.find((b) => b.slug === brand);
  const selectedModelObj = models.find((m) => m.slug === model);
  const selectedCatObj = categories.find((c) => c.slug === category);

  // Empty state inline fast quote form
  const [reqName, setReqName] = useState("");
  const [reqPhone, setReqPhone] = useState("");
  const [reqVin, setReqVin] = useState("");
  const [reqSending, setReqSending] = useState(false);
  const [reqCode, setReqCode] = useState<string | null>(null);

  const handleEmptyQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reqSending) return;
    setReqSending(true);
    try {
      const desc = [
        q.trim() ? `Aranan: ${q.trim()}` : "",
        selectedCatObj ? `Kategori: ${selectedCatObj.name}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: "part_quote",
          customerName: reqName,
          phone: reqPhone,
          brandName: selectedBrandObj?.name || "",
          modelName: selectedModelObj?.name || "",
          modelYear: year || "",
          vinNumber: reqVin,
          partDescription: desc || "Katalogda bulunmayan özel parça sorgusu",
          preferredContact: "whatsapp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Lütfen bilgilerinizi kontrol edin.", "error");
        return;
      }
      setReqCode(data.inquiry?.trackingCode || "UCL-2026");
      showToast("Özel parça talebiniz kaydedildi!");
    } finally {
      setReqSending(false);
    }
  };

  const filterPanelContent = (
    <div className="space-y-5">
      {/* Vehicle Fitment Card */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Car className="h-4 w-4 text-[#DC2626]" />
            Araç Uyumluluğu
          </h3>
          {selectedBrandObj && (
            <button
              type="button"
              onClick={() => {
                setSavedVehicle({
                  brandSlug: selectedBrandObj.slug,
                  brandName: selectedBrandObj.name,
                  modelSlug: selectedModelObj?.slug,
                  modelName: selectedModelObj?.name,
                  year: year ? Number(year) : undefined,
                });
                showToast("Aracınız garaja kaydedildi.");
              }}
              className="text-[11px] font-bold text-[#DC2626] hover:underline cursor-pointer"
            >
              Kaydet
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="relative">
            <select
              value={brand}
              onChange={(e) => {
                const nextBrand = e.target.value;
                setBrand(nextBrand);
                setModel("");
                setYear("");
                pushFilters({ brand: nextBrand, model: "", year: "" });
              }}
              aria-label="Marka filtresi"
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-900 focus:border-[#DC2626] focus:bg-white focus:outline-none"
            >
              <option value="">Tüm Markalar</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name} ({b.partCount ?? 0})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>

          <div className="relative">
            <select
              value={model}
              disabled={!brand}
              onChange={(e) => {
                const nextModel = e.target.value;
                setModel(nextModel);
                pushFilters({ model: nextModel });
              }}
              aria-label="Model filtresi"
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-900 focus:border-[#DC2626] focus:bg-white focus:outline-none disabled:opacity-50"
            >
              <option value="">
                {brand ? "Tüm Modeller" : "Önce marka seçin"}
              </option>
              {models.map((m) => (
                <option key={m.id} value={m.slug}>
                  {m.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>

          <div className="relative">
            <select
              value={year}
              onChange={(e) => {
                const nextYear = e.target.value;
                setYear(nextYear);
                pushFilters({ year: nextYear });
              }}
              aria-label="Model yılı filtresi"
              className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-900 focus:border-[#DC2626] focus:bg-white focus:outline-none"
            >
              <option value="">Tüm Model Yılları</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Category */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
          Parça Grubu
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              pushFilters({ category: "" });
            }}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
              !category
                ? "bg-[#090B0F] text-white"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <span>Tüm Kategoriler</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.slug);
                pushFilters({ category: c.slug });
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                category === c.slug
                  ? "bg-[#DC2626] text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className="truncate">{c.name}</span>
              <span
                className={cn(
                  "font-mono text-[10.5px]",
                  category === c.slug ? "text-red-100" : "text-slate-400"
                )}
              >
                {c.partCount ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Quality Type */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
          Kalite Sınıfı
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {["Orijinal OEM", "A+ Eşdeğer", "Performans"].map((qType) => (
            <button
              key={qType}
              type="button"
              onClick={() => {
                const next = quality === qType ? "" : qType;
                setQuality(next);
                pushFilters({ quality: next });
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-[11.5px] font-semibold transition cursor-pointer",
                quality === qType
                  ? "border-[#090B0F] bg-[#090B0F] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {qType}
            </button>
          ))}
        </div>
      </div>

      {/* Manufacturer */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
          Üretici Marka
        </h3>
        <div className="relative">
          <select
            value={manufacturer}
            onChange={(e) => {
              const next = e.target.value;
              setManufacturer(next);
              pushFilters({ manufacturer: next });
            }}
            aria-label="Üretici marka filtresi"
            className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-semibold text-slate-900 focus:border-[#DC2626] focus:bg-white focus:outline-none"
          >
            <option value="">Tüm Üreticiler</option>
            {manufacturers.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name} ({m.count})
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        </div>
      </div>

      {/* Stock only */}
      <div className="border-t border-slate-100 pt-4">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-bold text-slate-700">
            Sadece Stoktakileri Göster
          </span>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => {
              setInStock(e.target.checked);
              pushFilters({ inStock: e.target.checked });
            }}
            className="h-4 w-4 accent-[#DC2626] rounded cursor-pointer"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Filtreleri Temizle
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Page Header & Search Bar */}
      <div className="flex flex-col gap-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <nav className="text-xs text-slate-500 mb-1.5">
              <Link href="/" className="hover:text-[#DC2626]">
                Ana Sayfa
              </Link>
              <span className="mx-1.5">/</span>
              <span className="font-semibold text-slate-900">
                Yedek Parça Sorgula
              </span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {selectedBrandObj
                ? `${selectedBrandObj.name} ${selectedModelObj?.name ?? ""} Yedek Parçaları`
                : selectedCatObj
                  ? selectedCatObj.name
                  : "Yedek Parça Kataloğu"}
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            <strong className="font-mono text-slate-950">{initialTotal}</strong>{" "}
            uyumlu parça listeleniyor
          </p>
        </div>

        {/* Instant Search & Sort Toolbar */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushFilters({ q });
            }}
            className="flex flex-1 gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Parça adı, OEM numarası, kasa kodu veya marka yazın..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-100"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-xl bg-[#DC2626] px-5 text-xs sm:text-sm font-bold text-white hover:bg-[#B91C1C] transition cursor-pointer shrink-0"
            >
              Sorgula
            </button>
          </form>

          <div className="flex items-center gap-2">
            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex flex-1 sm:flex-initial h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-900"
            >
              <Filter className="h-4 w-4 text-[#DC2626]" />
              <span>Filtrele</span>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort dropdown */}
            <div className="relative flex-1 sm:flex-initial sm:w-48">
              <select
                value={sort}
                onChange={(e) => {
                  const next = e.target.value;
                  setSort(next);
                  pushFilters({ sort: next });
                }}
                aria-label="Sıralama"
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3.5 pr-9 text-xs font-bold text-slate-800 focus:border-[#DC2626] focus:outline-none"
              >
                <option value="featured">Önerilen Sıralama</option>
                <option value="price_asc">Fiyat: Düşükten Yükseğe</option>
                <option value="price_desc">Fiyat: Yüksekten Düşüğe</option>
                <option value="stock">Stok Durumu</option>
                <option value="newest">En Yeni Eklenenler</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {q.trim() && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  pushFilters({ q: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>&ldquo;{q.trim()}&rdquo;</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedBrandObj && (
              <button
                type="button"
                onClick={() => {
                  setBrand("");
                  setModel("");
                  pushFilters({ brand: "", model: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>{selectedBrandObj.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedModelObj && (
              <button
                type="button"
                onClick={() => {
                  setModel("");
                  pushFilters({ model: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>{selectedModelObj.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {year && (
              <button
                type="button"
                onClick={() => {
                  setYear("");
                  pushFilters({ year: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>Yıl: {year}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedCatObj && (
              <button
                type="button"
                onClick={() => {
                  setCategory("");
                  pushFilters({ category: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>{selectedCatObj.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {manufacturer && (
              <button
                type="button"
                onClick={() => {
                  setManufacturer("");
                  pushFilters({ manufacturer: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>{manufacturer}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {quality && (
              <button
                type="button"
                onClick={() => {
                  setQuality("");
                  pushFilters({ quality: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-[#DC2626]"
              >
                <span>{quality}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-bold text-[#DC2626] hover:underline ml-1 cursor-pointer"
            >
              Tümünü Temizle
            </button>
          </div>
        )}
      </div>

      {/* Main Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 rounded-2xl border border-slate-200 bg-white p-5">
          {filterPanelContent}
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {initialItems.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {initialItems.map((part) => (
                  <PartCard key={part.id} part={part} />
                ))}
              </div>

              {/* Pagination */}
              {initialTotalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  {pageWindow(initialPage, initialTotalPages).map((p, idx) =>
                    p === "…" ? (
                      <span key={`gap-${idx}`} className="px-1 text-slate-400">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => pushFilters({ page: p })}
                        className={cn(
                          "h-10 min-w-10 rounded-xl font-mono text-sm font-bold transition cursor-pointer",
                          p === initialPage
                            ? "bg-[#090B0F] text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 text-center space-y-6">
              <div className="max-w-lg mx-auto">
                <h2 className="text-xl font-extrabold text-slate-950">
                  Aradığınız Parça Çevrimiçi Katalogda Eşleşmedi
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Üçel Oto Maslak depomuzda tüm marka ve modeller için yüzlerce
                  ek stok ve hızlı tedarik imkanı bulunur. Hemen aşağıdan
                  numaranızı bırakın, 5 dakikada fiyat verelim.
                </p>
              </div>

              {reqCode ? (
                <div className="mx-auto max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                  <p className="font-bold">Talebiniz Kaydedildi!</p>
                  <p className="font-mono text-sm mt-1">
                    Takip Kodu: <strong>{reqCode}</strong>
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleEmptyQuote}
                  className="mx-auto max-w-xl grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left"
                >
                  <input
                    type="text"
                    required
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="Ad Soyad *"
                    className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="Telefon (05XX...) *"
                    className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
                  />
                  <input
                    type="text"
                    value={reqVin}
                    onChange={(e) => setReqVin(e.target.value.toUpperCase())}
                    placeholder="Şasi No (Opsiyonel)"
                    className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-xs"
                  />
                  <button
                    type="submit"
                    disabled={reqSending}
                    className="sm:col-span-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-sm font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
                  >
                    {reqSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Bu Parça İçin Özel Fiyat Teklifi İste</span>
                  </button>
                </form>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    `Merhaba Üçel Oto, "${q || selectedBrandObj?.name || "yedek parça"}" için fiyat ve stok sormak istiyorum.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15803D]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp&apos;tan Hemen Sor</span>
                </a>
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Tüm Parçaları Göster
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="animate-drawer-right fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-extrabold text-slate-950">
                Parça Filtreleri
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {filterPanelContent}
            </div>
            <div className="border-t border-slate-200 p-4 pb-safe">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full rounded-xl bg-[#090B0F] py-3 text-sm font-bold text-white"
              >
                Sonuçları Gör ({initialTotal})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
