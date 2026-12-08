"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import type { VehicleBrandDTO } from "@/lib/types";
import {
  INQUIRY_STATUS_META,
  ORDER_STATUS_META,
  SITE,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { cn, formatDateTr, formatPriceTry } from "@/lib/utils";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { CopyButton } from "./CopyButton";
import { useStore } from "./StoreProvider";

interface QuoteSectionProps {
  brands: VehicleBrandDTO[];
}

export function QuoteSection({ brands }: QuoteSectionProps) {
  const { showToast } = useStore();
  const [mode, setMode] = useState<"quote" | "track">("quote");

  // Quote form state
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [brandName, setBrandName] = useState("");
  const [modelName, setModelName] = useState("");
  const [modelYear, setModelYear] = useState("");
  const [vinNumber, setVinNumber] = useState("");
  const [partDescription, setPartDescription] = useState("");
  const [preferredContact, setPreferredContact] = useState<
    "whatsapp" | "phone" | "sms"
  >("whatsapp");
  const [submitting, setSubmitting] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  // Track state
  const [trackCode, setTrackCode] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<{
    type: "inquiry" | "order";
    data: Record<string, unknown>;
  } | null>(null);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: vinNumber.trim() ? "vin_lookup" : "part_quote",
          customerName,
          phone,
          brandName,
          modelName,
          modelYear,
          vinNumber,
          partDescription,
          preferredContact,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Lütfen form alanlarını kontrol edin.", "error");
        return;
      }
      setCreatedCode(data.inquiry?.trackingCode || "UCL-2026");
      showToast("Fiyat talebiniz başarıyla alındı!");
    } catch {
      showToast("Bir hata oluştu. Lütfen telefonla ulaşın.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = trackCode.trim().toUpperCase();
    if (!code) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrackResult(null);
    try {
      const res = await fetch(`/api/track?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || "Kayıt bulunamadı.");
        return;
      }
      setTrackResult(data);
    } catch {
      setTrackError("Sorgulama sırasında bağlantı hatası oluştu.");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <section
      id="sasi-sorgu"
      className="scroll-mt-20 relative overflow-hidden bg-[#090B0F] text-white py-16 sm:py-20"
    >
      <div className="absolute inset-0 bg-engineering-grid opacity-70 pointer-events-none" />
      <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-[#DC2626]/15 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative & Instant Contact */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-red-400">
                5 Dakikada Fiyat Teklifi
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Aradığınız Parçayı{" "}
                <span className="text-[#DC2626]">Şasi No</span> ile Hemen
                Sorgulayın.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                Katalogda olmayan veya emin olamadığınız tüm yedek parçalar için
                ruhsatınızdaki şasi numarasını ya da araç bilginizi gönderin;
                Maslak uzman ekibimiz orijinal & eşdeğer fiyat seçenekleriyle
                size hemen dönsün.
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  num: "01",
                  title: "Araç veya Şasi (VIN) Bilginizi Yazın",
                  desc: "Ruhsattaki 17 haneli şasi no ile %100 hatasız parça eşleştirme.",
                },
                {
                  num: "02",
                  title: "Orijinal & A+ Eşdeğer Fiyatları Alın",
                  desc: "Bütçenize göre hem orijinal OEM hem garantili eşdeğer teklif.",
                },
                {
                  num: "03",
                  title: "Aynı Gün Kargo veya Maslak Teslim",
                  desc: "İstanbul içi moto kurye, 81 ile aynı gün anlaşmalı kargo.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="font-mono text-xs font-extrabold text-[#DC2626] bg-red-500/15 border border-red-500/20 rounded-lg px-2 py-1 shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Hotline Box */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  Beklemeden Bize Ulaşın
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Hızlı Destek Hattı
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={SITE.phoneHref}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white py-3 px-4 text-sm font-extrabold text-[#090B0F] hover:bg-slate-100 transition"
                >
                  <Phone className="h-4 w-4 text-[#DC2626]" />
                  <span className="font-mono">{SITE.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    "Merhaba Üçel Oto, şasi numarası ile yedek parça fiyatı almak istiyorum."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] py-3 px-4 text-sm font-bold text-white hover:bg-[#15803D] transition"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp&apos;tan Yaz</span>
                </a>
              </div>
              <p className="flex items-start gap-2 text-xs text-slate-400 pt-1">
                <MapPin className="h-3.5 w-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{SITE.address}</span>
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-5 sm:p-8 text-slate-900 shadow-2xl">
              {/* Tabs */}
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => setMode("quote")}
                  className={cn(
                    "flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer",
                    mode === "quote"
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Yeni Parça / Fiyat Talebi
                </button>
                <button
                  type="button"
                  onClick={() => setMode("track")}
                  className={cn(
                    "flex-1 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer",
                    mode === "track"
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Talep / Sipariş Sorgula
                </button>
              </div>

              {mode === "quote" ? (
                createdCode ? (
                  <div className="py-6 text-center space-y-5">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-950">
                        Talebiniz Başarıyla Alındı!
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                        Üçel Oto Maslak ekibimiz aracınıza %100 uyumlu parçayı
                        kontrol edip seçtiğiniz kanaldan size en kısa sürede
                        dönüş yapacaktır.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
                      <div className="text-left">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          Takip Kodunuz
                        </p>
                        <p className="font-mono text-lg font-extrabold text-slate-950">
                          {createdCode}
                        </p>
                      </div>
                      <CopyButton text={createdCode} />
                    </div>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          `Merhaba Üçel Oto, ${createdCode} numaralı parça talebim için yazıyorum.\nAraç: ${brandName} ${modelName} ${modelYear}\nŞasi: ${vinNumber || "-"}\nParça: ${partDescription}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-bold text-white hover:bg-[#15803D]"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>WhatsApp&apos;tan Hızlandır</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setCreatedCode(null);
                          setPartDescription("");
                          setVinNumber("");
                        }}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Yeni Talep Oluştur
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleQuoteSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Ad Soyad *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Örn: Mehmet Yılmaz"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Telefon Numarası *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0534 686 70 29"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Marka
                        </label>
                        <input
                          list="ucel-brand-list"
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                          placeholder="Örn: BMW, Renault..."
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        />
                        <datalist id="ucel-brand-list">
                          {brands.map((b) => (
                            <option key={b.id} value={b.name} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Model / Motor
                        </label>
                        <input
                          type="text"
                          value={modelName}
                          onChange={(e) => setModelName(e.target.value)}
                          placeholder="Örn: 320i F30, 1.5 dCi"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Model Yılı
                        </label>
                        <input
                          type="text"
                          value={modelYear}
                          onChange={(e) => setModelYear(e.target.value)}
                          placeholder="Örn: 2021"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Şasi Numarası (VIN) — Opsiyonel, %100 uyum için önerilir
                      </label>
                      <input
                        type="text"
                        maxLength={24}
                        value={vinNumber}
                        onChange={(e) =>
                          setVinNumber(e.target.value.toUpperCase())
                        }
                        placeholder="Örn: WBA8E31000K512345 (17 Haneli)"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm tracking-wide text-slate-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Aradığınız Parça(lar) / OEM Kodu *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={partDescription}
                        onChange={(e) => setPartDescription(e.target.value)}
                        placeholder="İhtiyacınız olan parçaları (ör. ön sağ/sol fren diski, triger seti, sol LED far, orijinal veya yan sanayi tercihi) yazın..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none resize-none"
                      />
                    </div>

                    {/* Preferred Contact Channel */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-600">
                          Dönüş Tercihi:
                        </span>
                        {(
                          [
                            { id: "whatsapp", label: "WhatsApp" },
                            { id: "phone", label: "Telefon" },
                            { id: "sms", label: "SMS" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPreferredContact(opt.id)}
                            className={cn(
                              "rounded-full px-3 py-1 font-semibold transition cursor-pointer border",
                              preferredContact === opt.id
                                ? "border-[#090B0F] bg-[#090B0F] text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" />
                        Mesai içi ort. 5 dk yanıt
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>Ücretsiz Fiyat & Uyumluluk Teklifi Al</span>
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Bilgileriniz yalnızca parça fiyatlandırma ve iletişim
                      amacıyla kullanılır.
                    </p>
                  </form>
                )
              ) : (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-950">
                      Talep veya Sipariş Durumunu Öğrenin
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Size verilen <span className="font-mono">UCL-2026-...</span>{" "}
                      talep kodunu veya{" "}
                      <span className="font-mono">SIP-2026-...</span> sipariş
                      numarasını girin. (Örnek:{" "}
                      <button
                        type="button"
                        onClick={() => setTrackCode("UCL-2026-104820")}
                        className="font-mono text-[#DC2626] underline cursor-pointer"
                      >
                        UCL-2026-104820
                      </button>
                      )
                    </p>
                  </div>

                  <form onSubmit={handleTrack} className="flex gap-2">
                    <input
                      type="text"
                      value={trackCode}
                      onChange={(e) =>
                        setTrackCode(e.target.value.toUpperCase())
                      }
                      placeholder="UCL-2026-104820 veya SIP-2026-882410"
                      className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#DC2626] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={trackLoading}
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#090B0F] px-5 text-sm font-bold text-white hover:bg-[#DC2626] transition cursor-pointer"
                    >
                      {trackLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      <span>Sorgula</span>
                    </button>
                  </form>

                  {trackError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                      {trackError}
                    </div>
                  )}

                  {trackResult?.type === "inquiry" && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {String(trackResult.data.trackingCode)}
                        </span>
                        {(() => {
                          const meta =
                            INQUIRY_STATUS_META[
                              String(trackResult.data.status)
                            ] || INQUIRY_STATUS_META.pending;
                          return (
                            <span
                              className={`rounded-full border px-3 py-0.5 text-xs font-bold ${meta.bg} ${meta.color}`}
                            >
                              {meta.label}
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong className="text-slate-900">Talep:</strong>{" "}
                        {String(trackResult.data.partDescription)}
                      </p>
                      {typeof trackResult.data.quotedPriceTry === "number" && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-900">
                            Verilen Fiyat Teklifi:
                          </span>
                          <span className="font-mono text-base font-extrabold text-emerald-800">
                            {formatPriceTry(trackResult.data.quotedPriceTry)}
                          </span>
                        </div>
                      )}
                      {Boolean(trackResult.data.adminNote) && (
                        <p className="text-xs text-slate-700 bg-white rounded-lg border border-slate-200 p-3">
                          <strong>Üçel Oto Notu:</strong>{" "}
                          {String(trackResult.data.adminNote)}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        Tarih:{" "}
                        {formatDateTr(String(trackResult.data.createdAt))}
                      </p>
                    </div>
                  )}

                  {trackResult?.type === "order" && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {String(trackResult.data.orderNumber)}
                        </span>
                        {(() => {
                          const meta =
                            ORDER_STATUS_META[
                              String(trackResult.data.status)
                            ] || ORDER_STATUS_META.new;
                          return (
                            <span
                              className={`rounded-full border px-3 py-0.5 text-xs font-bold ${meta.bg} ${meta.color}`}
                            >
                              {meta.label}
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-xs text-slate-600">
                        Toplam Tutar:{" "}
                        <strong className="font-mono text-slate-900">
                          {formatPriceTry(Number(trackResult.data.totalTry))}
                        </strong>
                      </p>
                      <Link
                        href="/talep-takip"
                        className="inline-block text-xs font-bold text-[#DC2626] hover:underline"
                      >
                        Detaylı takip sayfasına git →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
