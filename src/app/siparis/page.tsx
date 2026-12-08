"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { PAYMENT_METHODS, PAYMENT_LABELS, canPayWith, type PaymentMethod } from "@/lib/payments";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";
import { cn, formatPriceTry } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { CopyButton } from "@/components/CopyButton";

interface CreatedOrderReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  deliveryMethod: string;
  paymentMethod: string;
  address: string;
  subtotalTry: number;
  shippingTry: number;
  totalTry: number;
  items: Array<{
    partName: string;
    oemNumber: string;
    quantity: number;
    lineTotalTry: number;
  }>;
}

export default function SiparisPage() {
  const {
    cartItems,
    subtotalTry,
    cartLoading,
    prepareCheckout,
    clearLocalCart,
    cartReady,
    showToast,
  } = useStore();

  const [deliveryMethod, setDeliveryMethod] = useState<
    "cargo" | "store_pickup" | "moto_courier"
  >("cargo");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank_transfer");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("İstanbul");
  const [district, setDistrict] = useState("Sarıyer");
  const [address, setAddress] = useState("");
  const [vehicleNote, setVehicleNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CreatedOrderReceipt | null>(null);

  const shippingTry =
    deliveryMethod === "store_pickup"
      ? 0
      : deliveryMethod === "moto_courier"
        ? SITE.motoCourierFee
        : subtotalTry >= SITE.freeShippingThreshold
          ? 0
          : SITE.standardShippingFee;

  const totalTry = subtotalTry + shippingTry;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const { sessionId, items } = await prepareCheckout();
      if (!items.length) {
        showToast("Sipariş vermek için önce bir parça ekleyin.", "error");
        return;
      }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(sessionId
            ? { "x-cart-session": sessionId }
            : {}),
        },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          city,
          district,
          address,
          deliveryMethod,
          paymentMethod,
          vehicleNote,
          cartSessionId: sessionId,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Sipariş oluşturulamadı.", "error");
        return;
      }
      setReceipt({
        orderNumber: data.order.orderNumber,
        customerName: data.order.customerName,
        phone: data.order.phone,
        deliveryMethod: data.order.deliveryMethod,
        paymentMethod: data.order.paymentMethod,
        address: data.order.address,
        subtotalTry: data.order.subtotalTry,
        shippingTry: data.order.shippingTry,
        totalTry: data.order.totalTry,
        items: data.items,
      });
      // Sipariş tamamlandı; tarayıcı yedeğindeki sepeti de temizle ki
      // eski ürünler bir sonraki ziyarette geri gelmesin.
      clearLocalCart();
      showToast("Siparişiniz başarıyla oluşturuldu!");
    } catch {
      showToast("Bağlantı hatası oluştu.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    const waText = `Merhaba Üçel Oto, ${receipt.orderNumber} numaralı siparişim oluşturuldu. Toplam: ${formatPriceTry(receipt.totalTry)}. Onay ve teslimat bilgisi rica ederim.`;
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Siparişiniz Alındı!
            </h1>
            <p className="text-sm text-slate-600">
              Teşekkürler <strong>{receipt.customerName}</strong>. Maslak
              ekibimiz parça uyumluluk kontrolünü yaparak en kısa sürede{" "}
              <span className="font-mono">{receipt.phone}</span> numarasından
              sizinle iletişime geçecektir.
            </p>
            <div className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Sipariş Numarası
                </p>
                <p className="font-mono text-lg font-extrabold text-slate-950">
                  {receipt.orderNumber}
                </p>
              </div>
              <CopyButton text={receipt.orderNumber} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Sipariş Özeti
            </h2>
            <ul className="divide-y divide-slate-100 text-sm">
              {receipt.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-4 py-2.5">
                  <div>
                    <p className="font-semibold text-slate-900">{it.partName}</p>
                    <p className="font-mono text-xs text-slate-500">
                      OEM: {it.oemNumber} × {it.quantity}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-slate-900 shrink-0">
                    {formatPriceTry(it.lineTotalTry)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-950">
              <span>Toplam (KDV Dahil)</span>
              <span className="font-mono">{formatPriceTry(receipt.totalTry)}</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">
            <strong className="text-slate-900">Teslimat Adresi:</strong>{" "}
            {receipt.address}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsAppUrl(waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] py-3 text-sm font-bold text-white hover:bg-[#15803D]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp ile Onayla</span>
            </a>
            <Link
              href={`/talep-takip?code=${encodeURIComponent(receipt.orderNumber)}`}
              className="flex flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-900 hover:bg-slate-50"
            >
              Siparişi Takip Et
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cartReady) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-4">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#DC2626]" />
        <p className="text-sm font-semibold text-slate-600">
          Sepetiniz yükleniyor...
        </p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white border border-slate-200 text-slate-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-950">
          Sepetinizde Ürün Bulunmuyor
        </h1>
        <p className="text-sm text-slate-500">
          Sipariş oluşturmak için önce aracınıza uygun yedek parçaları
          katalogdan sepetinize ekleyin.
        </p>
        <Link
          href="/parcalar"
          className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3 text-sm font-bold text-white hover:bg-[#B91C1C]"
        >
          Parça Kataloğuna Git
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-6">
        <Link
          href="/parcalar"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#DC2626]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Alışverişe Devam Et
        </Link>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-950">
          Sipariş & Teslimat Bilgileri
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Delivery Method */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-950">
              1. Teslimat Yöntemi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "cargo",
                  icon: Truck,
                  title: "Aynı Gün Kargo",
                  sub:
                    subtotalTry >= SITE.freeShippingThreshold
                      ? "Ücretsiz (81 İl)"
                      : `${formatPriceTry(SITE.standardShippingFee)} (81 İl)`,
                },
                {
                  id: "store_pickup",
                  icon: Store,
                  title: "Maslak Mağaza",
                  sub: "Ücretsiz Elden Teslim",
                },
                {
                  id: "moto_courier",
                  icon: Bike,
                  title: "İstanbul Kurye",
                  sub: `${formatPriceTry(SITE.motoCourierFee)} · Aynı Gün`,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = deliveryMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDeliveryMethod(
                        opt.id as "cargo" | "store_pickup" | "moto_courier"
                      );
                      if (opt.id === "store_pickup") {
                        setPaymentMethod("store_payment");
                      } else if (paymentMethod === "store_payment") {
                        setPaymentMethod("bank_transfer");
                      }
                    }}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition cursor-pointer",
                      active
                        ? "border-[#DC2626] bg-red-50/60 ring-1 ring-[#DC2626]"
                        : "border-slate-200 bg-slate-50 hover:bg-white"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        active ? "text-[#DC2626]" : "text-slate-500"
                      )}
                    />
                    <span className="text-xs font-extrabold text-slate-900">
                      {opt.title}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {deliveryMethod === "store_pickup" && (
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                <MapPin className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">
                    Teslim Alma Noktası — Üçel Oto Merkez
                  </p>
                  <p className="mt-0.5">{SITE.address}</p>
                  <p className="text-slate-500 mt-0.5">{SITE.workingHours}</p>
                </div>
              </div>
            )}
          </div>

          {/* Customer Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-950">
              2. İletişim & Adres Bilgileri
            </h2>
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
                  placeholder="0534 686 70 29"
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

            {deliveryMethod !== "store_pickup" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      İl *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      İlçe *
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Açık Teslimat Adresi *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Mahalle, cadde, sokak, bina no, daire..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Araç / Şasi No Notu (Gönderim Öncesi Ücretsiz Uyum Teyidi)
              </label>
              <input
                type="text"
                value={vehicleNote}
                onChange={(e) => setVehicleNote(e.target.value)}
                placeholder="Örn: 2018 VW Golf 7 1.6 TDI veya Şasi Numarası"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-[#DC2626] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Preference */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-950">
              3. Ödeme Tercihi
            </h2>
            <div className={cn("grid grid-cols-1 gap-2.5", deliveryMethod === "store_pickup" && "sm:grid-cols-2")}>
              {PAYMENT_METHODS.filter(method => canPayWith(method, deliveryMethod)).map(method => (
                <button
                  key={method}
                  type="button"
                  aria-pressed={paymentMethod === method}
                  onClick={() => setPaymentMethod(method)}
                  className={cn(
                    "rounded-xl border px-3.5 py-3 text-xs font-bold transition cursor-pointer",
                    paymentMethod === method
                      ? "border-[#090B0F] bg-[#090B0F] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                  )}
                >
                  {PAYMENT_LABELS[method]}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Siparişiniz onaylanmadan ve şasi uyumluluğu teyit edilmeden
              herhangi bir ücret tahsil edilmez.
            </p>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-extrabold text-slate-950">
            Sipariş Özeti ({cartItems.length} Ürün)
          </h2>

          <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <li key={item.partId} className="flex items-center gap-3 py-3">
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F1F2F4] border border-slate-200">
                  <Image
                    src={item.part.imageUrl}
                    alt={item.part.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {item.part.name}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {item.quantity} × {formatPriceTry(item.part.priceTry)}
                  </p>
                </div>
                <span className="font-mono text-xs font-extrabold text-slate-950 shrink-0">
                  {formatPriceTry(item.lineTotalTry)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Ara Toplam</span>
              <span className="font-mono font-semibold text-slate-900">
                {formatPriceTry(subtotalTry)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Teslimat Ücreti</span>
              <span className="font-mono font-semibold text-emerald-700">
                {shippingTry === 0 ? "Ücretsiz" : formatPriceTry(shippingTry)}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between text-lg font-extrabold text-slate-950">
              <span>Genel Toplam</span>
              <span className="font-mono">{formatPriceTry(totalTry)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cartLoading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-sm font-bold text-white shadow-lg shadow-red-600/20 hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Siparişi Onayla ({formatPriceTry(totalTry)})</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Üçel Oto Güvencesi · %100 Şasi Uyum Teyidi
          </p>
        </div>
      </form>
    </div>
  );
}
