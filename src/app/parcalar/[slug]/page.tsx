import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck, Truck, MapPin, CheckCircle2, Car } from "lucide-react";
import { getPartBySlug, getRelatedParts } from "@/lib/catalog";
import { computeDiscountPercent, formatPriceTry } from "@/lib/utils";
import { SITE } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";
import { PartDetailClient } from "@/components/PartDetailClient";
import { PartCard } from "@/components/PartCard";

export const dynamic = "force-dynamic";

interface PartPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PartPageProps): Promise<Metadata> {
  const { slug } = await params;
  const part = await getPartBySlug(slug);
  if (!part) return { title: "Parça Bulunamadı" };
  return {
    title: `${part.name} (OEM: ${part.oemNumber})`,
    description: `${part.name} — ${part.manufacturer} (${part.qualityType}). OEM: ${part.oemNumber}. Fiyat: ${formatPriceTry(part.priceTry)}. Üçel Oto Maslak.`,
  };
}

export default async function PartDetailPage({ params }: PartPageProps) {
  const { slug } = await params;
  const part = await getPartBySlug(slug);

  if (!part) {
    notFound();
  }

  const related = await getRelatedParts(part, 4);
  const discount = computeDiscountPercent(part.priceTry, part.compareAtPriceTry);
  const crossRefs = part.crossRefOems
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const specEntries = Object.entries(part.specsJson || {});

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#DC2626]">
          Ana Sayfa
        </Link>
        <span>/</span>
        <Link href="/parcalar" className="hover:text-[#DC2626]">
          Parçalar
        </Link>
        <span>/</span>
        <Link
          href={`/parcalar?category=${encodeURIComponent(part.categorySlug)}`}
          className="hover:text-[#DC2626]"
        >
          {part.categoryName}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-900 truncate max-w-xs">
          {part.oemNumber}
        </span>
      </nav>

      {/* Top Product Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
        {/* Image Column */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F1F2F4]">
            <Image
              src={part.imageUrl}
              alt={part.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="rounded-lg bg-[#090B0F] px-3 py-1 text-xs font-bold text-white">
                {part.qualityType}
              </span>
              {discount && (
                <span className="rounded-lg bg-[#DC2626] px-2.5 py-1 font-mono text-xs font-bold text-white">
                  -%{discount} İndirim
                </span>
              )}
            </div>
          </div>

          {/* Trust Micro-Badges */}
          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-800">
                {part.warrantyMonths} Ay Garanti
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <Truck className="h-4 w-4 text-[#DC2626] mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-800">
                Aynı Gün Kargo
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <MapPin className="h-4 w-4 text-slate-700 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-800">
                Maslak Teslim
              </p>
            </div>
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#DC2626]">
                {part.manufacturer} · {part.categoryName}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  part.stockQty > 0
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${part.stockQty > 0 ? "bg-emerald-500" : "bg-amber-500"}`}
                />
                {part.stockQty > 0
                  ? `Maslak Stokta (${part.stockQty} adet)`
                  : "Sipariş Üzerine (1-5 İş Günü)"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 leading-tight">
              {part.name}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">
              {part.description}
            </p>

            {/* OEM & SKU Strip */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  OEM Referans No
                </p>
                <p className="font-mono text-sm font-extrabold text-slate-950">
                  {part.oemNumber}
                </p>
              </div>
              <CopyButton text={part.oemNumber} label="OEM Kopyala" />
              <div className="ml-auto text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Stok Kodu
                </p>
                <p className="font-mono text-xs font-bold text-slate-700">
                  {part.sku}
                </p>
              </div>
            </div>

            {/* Price Block */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-mono text-3xl sm:text-4xl font-extrabold text-slate-950 tabular-nums">
                {formatPriceTry(part.priceTry)}
              </span>
              {part.compareAtPriceTry &&
                part.compareAtPriceTry > part.priceTry && (
                  <span className="font-mono text-lg text-slate-400 line-through tabular-nums">
                    {formatPriceTry(part.compareAtPriceTry)}
                  </span>
                )}
              <span className="text-xs font-medium text-slate-500">
                KDV Dahil
              </span>
            </div>

            {part.compareAtPriceTry &&
              part.compareAtPriceTry > part.priceTry && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                  <span>
                    Piyasa fiyatı{" "}
                    <strong className="font-mono line-through decoration-emerald-700/50">
                      {formatPriceTry(part.compareAtPriceTry)}
                    </strong>
                  </span>
                  <span className="text-emerald-400">→</span>
                  <span>
                    Üçel Oto fiyatı{" "}
                    <strong className="font-mono">
                      {formatPriceTry(part.priceTry)}
                    </strong>
                  </span>
                  <span className="ml-auto rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {formatPriceTry(part.compareAtPriceTry - part.priceTry)}{" "}
                    kazancınız
                  </span>
                </div>
              )}
          </div>

          <PartDetailClient part={part} />

          <p className="text-[11.5px] text-slate-500">
            Mağaza Teslimat Adresi:{" "}
            <strong className="text-slate-700">{SITE.address}</strong>
          </p>
        </div>
      </div>

      {/* Technical Specs & Compatible Vehicles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Compatible Vehicles Table */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Car className="h-5 w-5 text-[#DC2626]" />
            <h2 className="text-lg font-extrabold text-slate-950">
              Uyumlu Araçlar ({part.fitments.length} Model)
            </h2>
          </div>

          {part.fitments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Marka</th>
                    <th className="py-2.5 pr-3">Model / Kasa</th>
                    <th className="py-2.5 pr-3">Yıl Aralığı</th>
                    <th className="py-2.5">Motor Seçeneği</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {part.fitments.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-bold text-slate-900 whitespace-nowrap">
                        <Link
                          href={`/parcalar?brand=${encodeURIComponent(f.brandSlug)}`}
                          className="hover:text-[#DC2626]"
                        >
                          {f.brandName}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 text-slate-700 whitespace-nowrap">
                        {f.modelName}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {f.yearStart} – {f.yearEnd}
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        {f.engineSpec}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Uyumlu araç listesi için şasi numarası ile teyit alabilirsiniz.
            </p>
          )}
        </div>

        {/* Technical Specs & Cross-Reference OEMs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-slate-950 mb-4">
              Teknik Özellikler
            </h2>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-500">Üretici</dt>
                <dd className="font-bold text-slate-900">{part.manufacturer}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-500">Kalite Sınıfı</dt>
                <dd className="font-bold text-slate-900">{part.qualityType}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-500">Garanti Süresi</dt>
                <dd className="font-bold text-slate-900 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {part.warrantyMonths} Ay
                </dd>
              </div>
              {specEntries.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {crossRefs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-sm font-extrabold text-slate-950 mb-3">
                Karşılık (Muadil) OEM Numaraları
              </h3>
              <div className="flex flex-wrap gap-2">
                {[part.oemNumber, ...crossRefs].map((code) => (
                  <span
                    key={code}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Parts */}
      {related.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
              Aynı Kategorideki Diğer Parçalar
            </h2>
            <Link
              href={`/parcalar?category=${encodeURIComponent(part.categorySlug)}`}
              className="text-sm font-bold text-[#DC2626] hover:underline"
            >
              Tümünü Gör →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <PartCard key={item.id} part={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
