"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Send,
} from "lucide-react";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useStore } from "@/components/StoreProvider";

export default function IletisimPage() {
  const { showToast } = useStore();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<"contact" | "callback">(
    "callback"
  );
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          customerName,
          phone,
          email,
          partDescription: message,
          preferredContact: inquiryType === "callback" ? "phone" : "whatsapp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Mesaj gönderilemedi.", "error");
        return;
      }
      setTrackingCode(data.inquiry?.trackingCode || "UCL-2026");
      showToast("Mesajınız ulaştı! En kısa sürede dönüş yapacağız.");
    } catch {
      showToast("Bağlantı hatası oluştu.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
          İletişim & Yol Tarifi
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
          {SITE.companyName} — Bize Hemen Ulaşın
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600">
          Tüm marka ve model araçlarınız için yedek parça fiyat, stok ve şasi
          uyumluluk sorularınızda Maslak merkez mağazamızdan anında destek
          alabilirsiniz.
        </p>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#090B0F] text-white">
            <Phone className="h-5 w-5 text-[#DC2626]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Telefon Hattı
            </p>
            <a
              href={SITE.phoneHref}
              className="mt-1 block font-mono text-lg font-extrabold text-slate-950 hover:text-[#DC2626]"
            >
              {SITE.phoneDisplay}
            </a>
          </div>
          <div className="flex gap-2">
            <a
              href={SITE.phoneHref}
              className="flex-1 rounded-lg bg-[#090B0F] py-2 text-center text-xs font-bold text-white hover:bg-[#DC2626] transition"
            >
              Hemen Ara
            </a>
            <CopyButton text={SITE.phoneDisplay} label="Kopyala" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 flex flex-col justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A] text-white">
            <WhatsAppIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              WhatsApp Destek
            </p>
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-950">
              {SITE.phoneDisplay}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Ruhsat/parça fotoğrafı gönderin
            </p>
          </div>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-lg bg-[#16A34A] py-2 text-center text-xs font-bold text-white hover:bg-[#15803D] transition"
          >
            WhatsApp Sohbet Başlat
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mağaza Adresi
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900 leading-snug">
              {SITE.address}
            </p>
          </div>
          <CopyButton
            text={SITE.address}
            label="Adresi Kopyala"
            className="justify-center py-2"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Çalışma Saatleri
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {SITE.workingHours}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{SITE.sundayHours}</p>
          </div>
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Mail className="h-3.5 w-3.5" />
            {SITE.email}
          </a>
        </div>
      </div>

      {/* Split: Contact Form + Maslak Location Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-950">
            Bize Mesaj Bırakın / Sizi Arayalım
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Parça sorgusu, toptan servis anlaşması veya siparişinizle ilgili
            hızlı dönüş için formu doldurun.
          </p>

          {trackingCode ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-extrabold text-emerald-950">
                Mesajınız Kaydedildi!
              </h3>
              <p className="text-xs text-emerald-800">
                Kayıt Numaranız:{" "}
                <strong className="font-mono">{trackingCode}</strong>. Ekibimiz
                en kısa sürede sizinle iletişime geçecektir.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTrackingCode(null);
                  setMessage("");
                }}
                className="rounded-xl bg-white border border-emerald-300 px-4 py-2 text-xs font-bold text-emerald-900 cursor-pointer"
              >
                Yeni Mesaj Gönder
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInquiryType("callback")}
                  className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                    inquiryType === "callback"
                      ? "border-[#090B0F] bg-[#090B0F] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  Beni Arayın
                </button>
                <button
                  type="button"
                  onClick={() => setInquiryType("contact")}
                  className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                    inquiryType === "contact"
                      ? "border-[#090B0F] bg-[#090B0F] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  Genel / Toptan İletişim
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ad Soyad *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Telefon *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0555 555 55 55"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  E-posta (Opsiyonel)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mesajınız / Araç & Parça Bilgisi *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Araç marka-model-yıl, aradığınız parça veya mesajınızı yazabilirsiniz..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-sm font-bold text-white hover:bg-[#B91C1C] transition cursor-pointer"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Gönder</span>
              </button>
            </form>
          )}
        </div>

        {/* Location Showcase Card */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-[#090B0F] text-white overflow-hidden shadow-lg">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src="/images/maslak-showroom.jpg"
              alt="Üçel Oto Maslak Atatürk Oto Sanayi 1. Kısım"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B0F] via-[#090B0F]/30 to-transparent" />
            <div className="absolute top-4 left-4 rounded-full bg-[#DC2626] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Maslak / İSTANBUL
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-xl font-extrabold">
                Üçel Oto Merkez Mağaza & Depo
              </h3>
              <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                {SITE.address}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-400">
                Koordinatlar: {SITE.coordinates.lat}° N, {SITE.coordinates.lng}° E ·{" "}
                İTÜ Ayazağa Metrosu & TEM Maslak Çıkışına 3 dk
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 px-4 text-sm font-extrabold text-[#090B0F] hover:bg-slate-100 transition"
              >
                <Navigation className="h-4 w-4 text-[#DC2626]" />
                <span>Google Haritalar</span>
              </a>
              <a
                href={SITE.yandexMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 py-3 px-4 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                <MapPin className="h-4 w-4 text-red-400" />
                <span>Yandex Navigasyon</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
