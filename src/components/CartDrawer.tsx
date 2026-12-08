"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { quantityLimit } from "@/lib/cart-policy";
import { formatPriceTry } from "@/lib/utils";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function CartDrawer() {
  const {
    cartItems,
    totalQuantity,
    subtotalTry,
    cartLoading,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    SITE.freeShippingThreshold - subtotalTry
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotalTry / SITE.freeShippingThreshold) * 100)
  );

  const whatsappSummary =
    cartItems.length > 0
      ? `Merhaba Üçel Oto (uceloto.com), sepetimdeki şu parçalar için sipariş/uyum teyidi almak istiyorum:\n` +
        cartItems
          .map(
            (i, idx) =>
              `${idx + 1}. ${i.part.name} (OEM: ${i.part.oemNumber}) x${i.quantity} — ${formatPriceTry(i.lineTotalTry)}`
          )
          .join("\n") +
        `\nAra Toplam: ${formatPriceTry(subtotalTry)}`
      : undefined;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Alışveriş Sepeti">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <div className="animate-drawer-right relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Sepetim</h2>
              <p className="text-xs text-slate-500">
                {cartItems.length} farklı parça · {totalQuantity} adet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Sepeti kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {cartItems.length > 0 && (
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="text-emerald-700 font-semibold">
                  Tebrikler! Aynı gün ücretsiz kargo kazandınız.
                </span>
              ) : (
                <span>
                  Ücretsiz kargo için{" "}
                  <strong className="font-mono text-slate-900">
                    {formatPriceTry(remainingForFreeShipping)}
                  </strong>{" "}
                  daha ekleyin.
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-4">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Sepetiniz henüz boş
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Aracınızın marka, model veya OEM kodunu girerek uyumlu yedek
                parçaları hemen ekleyebilirsiniz.
              </p>
              <Link
                href="/parcalar"
                onClick={() => setCartOpen(false)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#B91C1C] transition"
              >
                Parçaları Sorgula
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {cartItems.map((item) => (
                <li key={item.partId} className="flex gap-3.5 py-4">
                  <Link
                    href={`/parcalar/${item.part.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#F1F2F4]"
                  >
                    <Image
                      src={item.part.imageUrl}
                      alt={item.part.name}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/parcalar/${item.part.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-2 hover:text-[#DC2626]"
                        >
                          {item.part.name}
                        </Link>
                        <button
                          type="button"
                          disabled={cartLoading}
                          onClick={() => removeFromCart(item.partId)}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-[#DC2626] shrink-0"
                          aria-label="Ürünü kaldır"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {item.part.manufacturer} · OEM: {item.part.oemNumber}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          disabled={cartLoading}
                          onClick={() =>
                            updateCartQty(item.partId, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40"
                          aria-label="Azalt"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={
                            cartLoading ||
                            item.quantity >= quantityLimit(item.part.stockQty)
                          }
                          onClick={() =>
                            updateCartQty(item.partId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40"
                          aria-label="Artır"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-bold text-slate-950 tabular-nums">
                        {formatPriceTry(item.lineTotalTry)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50/80 px-5 py-4 pb-safe space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Ara Toplam (KDV Dahil)</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPriceTry(subtotalTry)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Kargo / Maslak Mağaza Teslim</span>
                <span className="font-medium text-emerald-700">
                  {remainingForFreeShipping === 0
                    ? "Ücretsiz"
                    : `${formatPriceTry(SITE.standardShippingFee)} (Mağaza Ücretsiz)`}
                </span>
              </div>
            </div>

            <div className="grid gap-2">
              <button type="button" onClick={() => setCartOpen(false)} className="py-2 text-xs font-bold text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-[#DC2626]">
                Alışverişe devam et
              </button>
              <Link
                href="/siparis"
                onClick={() => setCartOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#B91C1C]"
              >
                <span>Siparişi Tamamla</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={buildWhatsAppUrl(whatsappSummary)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <WhatsAppIcon className="h-4 w-4 text-emerald-600" />
                <span>WhatsApp ile Hızlı Sipariş Ver</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
