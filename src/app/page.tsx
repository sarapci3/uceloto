import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
  BadgePercent,
} from "lucide-react";
import {
  getAllBrandsWithCounts,
  getAllCategoriesWithCounts,
  getCatalogStats,
  searchParts,
} from "@/lib/catalog";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { HeroSearchConsole } from "@/components/HeroSearchConsole";
import { FeaturedCatalog } from "@/components/FeaturedCatalog";
import { BrandDirectory } from "@/components/BrandDirectory";
import { QuoteSection } from "@/components/QuoteSection";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brands, categories, featuredResult, stats] = await Promise.all([
    getAllBrandsWithCounts(),
    getAllCategoriesWithCounts(),
    searchParts({ sort: "featured", limit: 8, page: 1 }),
    getCatalogStats(),
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col">
      {/* 1. OBSIDIAN HERO WITH INSTANT SPARE PART QUERY ENGINE */}
      <section className="relative overflow-hidden bg-[#090B0F] text-white">
        {/* Background studio image */}
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src="/images/hero-engine.jpg"
            alt="Üçel Oto hassas otomotiv yedek parça mühendisliği"
            fill
            priority
            sizes="100vw"
            className="object-cover object-right opacity-65 sm:opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B0F] via-[#090B0F]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0F]/95 via-transparent to-[#090B0F]/45" />
          <div className="absolute inset-0 bg-engineering-grid opacity-45" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-5 pb-11 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20">
          {/* Top headline block */}
          <div className="max-w-3xl">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#DC2626] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white shadow-lg shadow-red-900/30">
                <BadgePercent className="h-3.5 w-3.5" />
                Tüm parçalarda %20 İndirim
              </span>
            </div>
            <h1 className="mt-3 sm:mt-4 text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
              Aradığınız Yedek Parçayı{" "}
              <span className="text-[#DC2626]">Saniyeler İçinde</span> Sorgulayın.
            </h1>
            <p className="mt-3.5 sm:mt-4 max-w-2xl text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed">
              <strong className="text-white font-semibold">Üçel Oto</strong>{" "}
              güvencesiyle tüm marka ve model araçlar için %100 şasi uyumlu
              orijinal OEM ve A+ eşdeğer parçalar. Aynı gün kargo veya Maslak
              mağazamızdan hemen teslim.
            </p>
          </div>
          {/* Instant Query Console (Above the Fold!) */}
          <div className="mt-5 sm:mt-6">
            <HeroSearchConsole brands={brands} categories={categories} />
          </div>
          {/* Subtle direct contact line below query box */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white font-semibold transition"
              >
                <Phone className="h-3.5 w-3.5 text-[#DC2626]" />
                <span>Direkt Hat:</span>
                <span className="font-mono">{SITE.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp&apos;tan Ruhsat/Şasi Gönder</span>
              </a>
            </div>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
              {SITE.address}
            </span>
          </div>
        </div>
      </section>

      {/* 2. ARCHITECTURAL TRUST & STATS STRIP */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-100">
            {[
              {
                icon: Wrench,
                title: `${stats.totalBrands}+ Araç Markası`,
                desc: `${stats.totalModels}+ model & özel tedarik`,
              },
              {
                icon: ShieldCheck,
                title: "%100 Şasi Uyumu",
                desc: "Kargo öncesi ücretsiz teyit",
              },
              {
                icon: Truck,
                title: "Aynı Gün Gönderim",
                desc: "81 ile kargo · İstanbul kurye",
              },
              {
                icon: BadgePercent,
                title: "%20 Piyasa Altı Fiyat",
                desc: "Her parçada garantili indirim",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 py-4 sm:py-5 px-3 sm:px-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED LIVE CATALOG WITH CATEGORY TABS */}
      <FeaturedCatalog
        categories={categories}
        initialParts={featuredResult.items}
        totalCatalogParts={stats.totalParts}
      />

      {/* 4. ANA YEDEK PARÇA GRUPLARI */}
      <section className="mx-auto box-border w-full min-w-0 max-w-7xl px-4 pb-14 sm:px-6 sm:pb-18">
        <div className="mb-7 flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
              Kategoriye Göre Ara
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Ana Yedek Parça Grupları
            </h2>
          </div>
          <p className="min-w-0 max-w-md text-xs text-slate-500 sm:text-sm">
            Brembo, Bosch, Mann-Filter, Mahle, Continental, Sachs, Hella ve
            Valeo gibi dünya devi üreticilerin garantili ürünleri.
          </p>
        </div>

        <div className="grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/parcalar?category=${encodeURIComponent(cat.slug)}`}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DC2626]/50 hover:shadow-[0_12px_28px_rgba(9,11,15,0.07)]"
            >
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#F1F2F4]">
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-contain transition-transform duration-300 lg:object-cover lg:group-hover:scale-105"
                />
                <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-xs transition group-hover:bg-[#DC2626] group-hover:text-white">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="min-w-0 p-2.5 sm:p-4">
                <div className="flex min-w-0 items-start justify-between gap-2 lg:items-center">
                  <h3 className="min-w-0 flex-1 text-sm font-extrabold text-slate-950 transition-colors [overflow-wrap:anywhere] group-hover:text-[#DC2626] sm:text-[15px] lg:truncate">
                    {cat.name}
                  </h3>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-400">
                    {cat.partCount ?? 0}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 [overflow-wrap:anywhere] sm:text-xs">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. ALL 24+ BRANDS DIRECTORY */}
      <BrandDirectory brands={brands} />

      {/* 6. DEDICATED ŞASİ (VIN) / FAST QUOTE & TRACKING SECTION */}
      <QuoteSection brands={brands} />

      {/* 7. MASLAK SHOWROOM & EASY ACCESS SECTION */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 sm:p-8 lg:p-10">
            {/* Showroom visual */}
            <div className="lg:col-span-6 relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-lg">
              <Image
                src="/images/maslak-showroom.jpg"
                alt="Üçel Oto Maslak Atatürk Oto Sanayi Merkez Mağaza"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B0F]/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-red-400">
                    Merkez Depo & Mağaza
                  </p>
                  <p className="text-base sm:text-lg font-extrabold">
                    Maslak Atatürk Oto Sanayi 1. Kısım
                  </p>
                </div>
                <span className="hidden sm:inline-flex rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 font-mono text-xs font-bold">
                  No: 24-25-27
                </span>
              </div>
            </div>
            {/* Address & Direct Access */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
                  Bize Ulaşmak Çok Kolay
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  {SITE.companyName} — {SITE.domain}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  İster Maslak&apos;taki mağazamıza gelerek parçanızı elden
                  teslim alın, ister İstanbul içi hızlı moto kurye veya
                  Türkiye&apos;nin tüm illerine aynı gün kargo ile sipariş
                  verin.
                </p>
              </div>
              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Açık Adres
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                        {SITE.address}
                      </p>
                    </div>
                  </div>
                  <CopyButton
                    text={SITE.address}
                    label="Kopyala"
                    className="shrink-0"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3">
                    <Phone className="h-5 w-5 text-[#DC2626] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Telefon & WhatsApp
                      </p>
                      <a
                        href={SITE.phoneHref}
                        className="font-mono text-sm font-extrabold text-slate-950 hover:text-[#DC2626]"
                      >
                        {SITE.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3">
                    <Clock className="h-5 w-5 text-slate-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Çalışma Saatleri
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {SITE.workingHoursShort}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={SITE.phoneHref}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#090B0F] px-5 py-3 text-sm font-bold text-white hover:bg-[#DC2626] transition"
                >
                  <Phone className="h-4 w-4" />
                  <span>Hemen Ara</span>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-bold text-white hover:bg-[#15803D] transition"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={SITE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100 transition"
                >
                  <Navigation className="h-4 w-4 text-[#DC2626]" />
                  <span>Yol Tarifi Al</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
