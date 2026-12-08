"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, PackageSearch, Phone, Search } from "lucide-react";
import {
  INQUIRY_STATUS_META,
  ORDER_STATUS_META,
  SITE,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { formatDateTr, formatPriceTry } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

interface TrackOrderItem {
  partName: string;
  oemNumber: string;
  manufacturer: string;
  quantity: number;
  unitPriceTry: number;
  lineTotalTry: number;
}

function TrackContent() {
  const sp = useSearchParams();
  const initialCode = sp.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    type: "inquiry" | "order";
    data: Record<string, unknown>;
  } | null>(null);

  const runSearch = async (target: string) => {
    const clean = target.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/track?code=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kayıt bulunamadı.");
        return;
      }
      setResult(data);
    } catch {
      setError("Sorgulama sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      runSearch(initialCode);
    }
  }, [initialCode]);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626]">
          <PackageSearch className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
          Talep & Sipariş Takibi
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Parça fiyat talebinizin (<span className="font-mono">UCL-2026-...</span>)
          veya siparişinizin (<span className="font-mono">SIP-2026-...</span>)
          anlık durumunu sorgulayın.
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(code);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Örn: UCL-2026-104820 veya SIP-2026-882410"
            className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm text-slate-900 focus:border-[#DC2626] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 text-sm font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>Sorgula</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Örnek Kodlar:</span>
          <button
            type="button"
            onClick={() => {
              setCode("UCL-2026-104820");
              runSearch("UCL-2026-104820");
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:border-[#DC2626] cursor-pointer"
          >
            UCL-2026-104820 (Talep)
          </button>
          <button
            type="button"
            onClick={() => {
              setCode("SIP-2026-882410");
              runSearch("SIP-2026-882410");
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:border-[#DC2626] cursor-pointer"
          >
            SIP-2026-882410 (Sipariş)
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {result?.type === "inquiry" && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Parça Fiyat Talebi
                </p>
                <p className="font-mono text-lg font-extrabold text-slate-950">
                  {String(result.data.trackingCode)}
                </p>
              </div>
              {(() => {
                const meta =
                  INQUIRY_STATUS_META[String(result.data.status)] ||
                  INQUIRY_STATUS_META.pending;
                return (
                  <span
                    className={`rounded-full border px-3.5 py-1 text-xs font-bold ${meta.bg} ${meta.color}`}
                  >
                    {meta.label}
                  </span>
                );
              })()}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-400 font-semibold">Müşteri</dt>
                <dd className="font-bold text-slate-900">
                  {String(result.data.customerName)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 font-semibold">Araç</dt>
                <dd className="font-bold text-slate-900">
                  {[
                    result.data.brandName,
                    result.data.modelName,
                    result.data.modelYear,
                  ]
                    .filter(Boolean)
                    .join(" ") || "Belirtilmedi"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-400 font-semibold">
                  Talep Detayı
                </dt>
                <dd className="text-slate-700 mt-0.5">
                  {String(result.data.partDescription)}
                </dd>
              </div>
            </dl>

            {typeof result.data.quotedPriceTry === "number" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-900">
                  Üçel Oto Fiyat Teklifi (KDV Dahil)
                </span>
                <span className="font-mono text-xl font-extrabold text-emerald-800">
                  {formatPriceTry(result.data.quotedPriceTry)}
                </span>
              </div>
            )}

            {Boolean(result.data.adminNote) && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
                <strong className="text-slate-900">Uzman Notu:</strong>{" "}
                {String(result.data.adminNote)}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
              <span>
                Oluşturulma: {formatDateTr(String(result.data.createdAt))}
              </span>
              <a
                href={buildWhatsAppUrl(
                  `Merhaba Üçel Oto, ${String(result.data.trackingCode)} kodlu talebim hakkında bilgi almak istiyorum.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:underline"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                WhatsApp&apos;tan Sor
              </a>
            </div>
          </div>
        )}

        {result?.type === "order" && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Yedek Parça Siparişi
                </p>
                <p className="font-mono text-lg font-extrabold text-slate-950">
                  {String(result.data.orderNumber)}
                </p>
              </div>
              {(() => {
                const meta =
                  ORDER_STATUS_META[String(result.data.status)] ||
                  ORDER_STATUS_META.new;
                return (
                  <span
                    className={`rounded-full border px-3.5 py-1 text-xs font-bold ${meta.bg} ${meta.color}`}
                  >
                    {meta.label}
                  </span>
                );
              })()}
            </div>

            <div className="space-y-2">
              {(Array.isArray(result.data.items)
                ? (result.data.items as TrackOrderItem[])
                : []
              ).map((it, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{it.partName}</p>
                    <p className="font-mono text-slate-500">
                      OEM: {it.oemNumber} · {it.quantity} Adet
                    </p>
                  </div>
                  <span className="font-mono font-extrabold text-slate-950">
                    {formatPriceTry(it.lineTotalTry)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
              <span className="text-slate-600">
                Teslimat: {String(result.data.city)} /{" "}
                {String(result.data.district)}
              </span>
              <span className="font-mono text-base font-extrabold text-slate-950">
                Toplam: {formatPriceTry(Number(result.data.totalTry))}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-slate-500">
        Destek için doğrudan arayabilirsiniz:{" "}
        <a
          href={SITE.phoneHref}
          className="inline-flex items-center gap-1 font-mono font-bold text-slate-900 hover:text-[#DC2626]"
        >
          <Phone className="h-3 w-3" />
          {SITE.phoneDisplay}
        </a>
      </div>
    </div>
  );
}

export default function TalepTakipPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-7 w-7 animate-spin text-[#DC2626]" />
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
