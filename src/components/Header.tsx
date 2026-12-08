"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car,
  Clock,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  X,
  ArrowUpRight,
  PackageSearch,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useStore } from "./StoreProvider";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/parcalar", label: "Parça Sorgula" },
  { href: "/#markalar", label: "Markalar" },
  { href: "/#sasi-sorgu", label: "Şasi Sorgu" },
  { href: "/iletisim", label: "İletişim" },
];

export function Header() {
  const pathname = usePathname();
  const {
    totalQuantity,
    setCartOpen,
    savedVehicle,
    setSavedVehicle,
    setQuickSearchOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setQuickSearchOpen]);

  return (
    <>
      {/* Slim Top Utility Strip (Desktop) */}
      <div className="hidden lg:block bg-[#090B0F] text-slate-300 border-b border-white/10">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-6 text-[11.5px]">
          <div className="flex items-center gap-5 min-w-0">
            <a
              href={SITE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors truncate"
            >
              <MapPin className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
              <span className="truncate">{SITE.address}</span>
            </a>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {SITE.workingHoursShort}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-emerald-400 font-medium whitespace-nowrap">
              Tüm Parçalarda Piyasa Fiyatının %20 Altı · 81 İle Aynı Gün Kargo
            </span>
            <span className="text-white/20">|</span>
            <Link
              href="/talep-takip"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white transition-colors whitespace-nowrap"
            >
              <PackageSearch className="h-3.5 w-3.5" />
              Talep / Sipariş Takip
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded-lg"
            aria-label="Üçel Oto Ana Sayfa"
          >
            <BrandLogo variant="light" />
          </Link>

          {/* Primary Desktop Navigation */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Ana Menü"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/parcalar"
                  ? pathname.startsWith("/parcalar")
                  : item.href === "/iletisim"
                    ? pathname === "/iletisim"
                    : false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-red-50 text-[#DC2626]"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Saved Vehicle Badge (Desktop) */}
            {savedVehicle && (
              <div className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 pl-3 pr-1.5 py-1 text-xs font-semibold text-slate-800">
                <Car className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                <Link
                  href={`/parcalar?brand=${encodeURIComponent(savedVehicle.brandSlug)}${savedVehicle.modelSlug ? `&model=${encodeURIComponent(savedVehicle.modelSlug)}` : ""}${savedVehicle.year ? `&year=${savedVehicle.year}` : ""}`}
                  className="max-w-[140px] truncate hover:text-[#DC2626]"
                >
                  {savedVehicle.brandName}
                  {savedVehicle.modelName ? ` ${savedVehicle.modelName.split(" ")[0]}` : ""}
                </Link>
                <button
                  type="button"
                  onClick={() => setSavedVehicle(null)}
                  className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  title="Seçili aracı temizle"
                  aria-label="Seçili aracı temizle"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Instant Search Button */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
              aria-label="Hızlı parça veya OEM ara"
            >
              <Search className="h-4 w-4" />
              <span className="hidden lg:inline text-xs font-medium text-slate-500">
                OEM Ara
              </span>
              <kbd className="hidden xl:inline-flex h-5 items-center rounded border border-slate-200 bg-white px-1.5 font-mono text-[10px] text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Phone Hotline CTA */}
            <a
              href={SITE.phoneHref}
              className="group hidden sm:inline-flex h-10 items-center gap-2 rounded-xl bg-[#090B0F] px-3.5 text-xs font-bold text-white transition hover:bg-[#DC2626] whitespace-nowrap shrink-0"
            >
              <Phone className="h-3.5 w-3.5 text-[#DC2626] transition-colors group-hover:text-white" />
              <span className="font-mono tracking-tight">{SITE.phoneDisplay}</span>
            </a>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 shrink-0 whitespace-nowrap"
              aria-label="Sepeti aç"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline text-xs font-bold">Sepet</span>
              {totalQuantity > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1.5 font-mono text-[11px] font-bold text-white">
                  {totalQuantity}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 shrink-0"
              aria-label="Menüyü aç"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="animate-drawer-right fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <BrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Menüyü kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {savedVehicle && (
                <div className="rounded-xl border border-red-100 bg-red-50/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                      Kayıtlı Aracınız
                    </span>
                    <button
                      type="button"
                      onClick={() => setSavedVehicle(null)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Temizle
                    </button>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {savedVehicle.brandName} {savedVehicle.modelName ?? ""}{" "}
                    {savedVehicle.year ?? ""}
                  </p>
                </div>
              )}

              <nav className="flex flex-col gap-1.5">
                {[
                  { href: "/", label: "Ana Sayfa" },
                  ...NAV_LINKS,
                  { href: "/talep-takip", label: "Talep & Sipariş Takip" },
                  { href: "/siparis", label: "Sepet & Sipariş" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-semibold text-slate-800 hover:bg-slate-100 transition"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </nav>

              <div className="space-y-2.5 border-t border-slate-100 pt-5">
                <a
                  href={SITE.phoneHref}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#090B0F] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
                >
                  <Phone className="h-4 w-4 text-[#DC2626]" />
                  <span>{SITE.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp ile Parça Sor</span>
                </a>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 space-y-2 border border-slate-100">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{SITE.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{SITE.workingHours}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
