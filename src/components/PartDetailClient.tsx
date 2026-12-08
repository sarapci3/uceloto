"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingBag,
} from "lucide-react";
import type { PartDTO } from "@/lib/types";
import { useStore } from "./StoreProvider";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { formatPriceTry } from "@/lib/utils";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface PartDetailClientProps {
  part: PartDTO;
}

export function PartDetailClient({ part }: PartDetailClientProps) {
  const { addToCart, savedVehicle, showToast } = useStore();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  // Quick VIN fitment check drawer/inline
  const [vinOpen, setVinOpen] = useState(false);
  const [vName, setVName] = useState("");
  const [vPhone, setVPhone] = useState("");
  const [vVin, setVVin] = useState("");
  const [vSending, setVSending] = useState(false);
  const [vDone, setVDone] = useState<string | null>(null);

  const inStock = part.stockQty > 0;
  const maxOrderQty = inStock ? Math.min(part.stockQty, 20) : 5;

  const vehicleMatch = savedVehicle
    ? part.fitments.some((f) => {
        if (f.brandSlug !== savedVehicle.brandSlug) return false;
        if (savedVehicle.modelSlug && f.modelSlug !== savedVehicle.modelSlug)
          return false;
        if (
          savedVehicle.year &&
          (savedVehicle.year < f.yearStart || savedVehicle.year > f.yearEnd)
        )
          return false;
        return true;
      })
    : null;

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    await addToCart(part.id, qty, true);
    setAdding(false);
  };

  const handleVinCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vSending) return;
    setVSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: "vin_lookup",
          customerName: vName,
          phone: vPhone,
          vinNumber: vVin,
          oemNumber: part.oemNumber,
          partDescription: `"${part.name}" (OEM: ${part.oemNumber}) için şasi uyumluluk teyidi.`,
          preferredContact: "whatsapp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Lütfen alanları kontrol edin.", "error");
        return;
      }
      setVDone(data.inquiry?.trackingCode || "UCL-2026");
      showToast("Uyumluluk kontrol talebiniz iletildi!");
    } finally {
      setVSending(false);
    }
  };

  const waMessage = `Merhaba Üçel Oto (${SITE.domain}), "${part.name}" (OEM: ${part.oemNumber}, SKU: ${part.sku}, Fiyat: ${formatPriceTry(part.priceTry)}) parçası için uyumluluk ve stok teyidi almak istiyorum.`;

  return (
    <div className="space-y-4">
      {/* Saved vehicle live compatibility banner */}
      {savedVehicle && vehicleMatch !== null && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
            vehicleMatch
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {vehicleMatch ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold">
              {vehicleMatch
                ? `Kayıtlı aracınıza uyumlu: ${savedVehicle.brandName} ${savedVehicle.modelName ?? ""} ${savedVehicle.year ?? ""}`
                : `Kayıtlı aracınızla (${savedVehicle.brandName} ${savedVehicle.modelName ?? ""}) uyumluluk teyidi önerilir.`}
            </p>
            <p className="opacity-80 mt-0.5">
              Kesin emin olmak için aşağıdan şasi numaranızla ücretsiz kontrol
              isteyebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Quantity + Add to cart */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="inline-flex h-12 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-1 sm:w-36 shrink-0">
          <button
            type="button"
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-white disabled:opacity-40 cursor-pointer"
            aria-label="Adet azalt"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="font-mono text-base font-extrabold text-slate-950">
            {qty}
          </span>
          <button
            type="button"
            disabled={qty >= maxOrderQty}
            onClick={() => setQty((q) => Math.min(maxOrderQty, q + 1))}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-white disabled:opacity-40 cursor-pointer"
            aria-label="Adet artır"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={adding}
          onClick={handleAdd}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
        >
          {adding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
          <span>
            {inStock
              ? "Sepete Ekle"
              : "Sipariş Üzerine Sepete Ekle (1-5 İş Günü)"}
          </span>
        </button>
      </div>

      {/* Instant Contact Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={buildWhatsAppUrl(waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 text-xs sm:text-sm font-bold text-white transition hover:bg-[#15803D]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>WhatsApp ile Uyumluluk Sor</span>
        </a>
        <a
          href={SITE.phoneHref}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#090B0F] px-4 text-xs sm:text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <Phone className="h-4 w-4 text-[#DC2626]" />
          <span className="font-mono">{SITE.phoneDisplay}</span>
        </a>
      </div>

      {/* Inline Şasi Check Toggle */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <button
          type="button"
          onClick={() => setVinOpen((v) => !v)}
          className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-900 cursor-pointer"
        >
          <span>Şasi (VIN) Numarası ile %100 Uyum Teyidi İste</span>
          <span className="text-[#DC2626]">{vinOpen ? "Kapat −" : "Aç +"}</span>
        </button>

        {vinOpen && (
          <div className="mt-3 pt-3 border-t border-slate-200">
            {vDone ? (
              <p className="text-xs font-semibold text-emerald-700">
                Talebiniz alındı! Takip Kodu:{" "}
                <strong className="font-mono">{vDone}</strong>. Uzmanımız 5 dk
                içinde dönecektir.
              </p>
            ) : (
              <form onSubmit={handleVinCheck} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    placeholder="Ad Soyad *"
                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    value={vPhone}
                    onChange={(e) => setVPhone(e.target.value)}
                    placeholder="Telefon (05XX...) *"
                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={vVin}
                    onChange={(e) => setVVin(e.target.value.toUpperCase())}
                    placeholder="17 Haneli Şasi (VIN) Numarası *"
                    className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                  />
                  <button
                    type="submit"
                    disabled={vSending}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#090B0F] px-4 text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
                  >
                    {vSending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Gönder
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
