"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Lock,
  LogOut,
  Package,
  Phone,
  Plus,
  RefreshCw,
  ShoppingBag,
  MessageSquareText,
  Save,
} from "lucide-react";
import {
  INQUIRY_STATUS_META,
  ORDER_STATUS_META,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { cn, formatDateTr, formatPriceTry } from "@/lib/utils";
import type { CategoryDTO, PartDTO } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

interface AdminInquiry {
  id: number;
  trackingCode: string;
  inquiryType: string;
  customerName: string;
  phone: string;
  email: string | null;
  brandName: string | null;
  modelName: string | null;
  modelYear: string | null;
  vinNumber: string | null;
  oemNumber: string | null;
  partDescription: string;
  preferredContact: string;
  status: string;
  quotedPriceTry: number | null;
  adminNote: string | null;
  createdAt: string;
}

interface AdminOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  district: string;
  address: string;
  deliveryMethod: string;
  paymentMethod: string;
  vehicleNote: string | null;
  totalTry: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: number;
    partName: string;
    oemNumber: string;
    quantity: number;
    lineTotalTry: number;
  }>;
}

export default function YonetimPage() {
  const { showToast } = useStore();
  const [authChecked, setAuthChecked] = useState(false);
  const [authedUser, setAuthedUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<"inquiries" | "orders" | "parts">("inquiries");
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [parts, setParts] = useState<PartDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Add new part form
  const [showAddPart, setShowAddPart] = useState(false);
  const [newSku, setNewSku] = useState("");
  const [newOem, setNewOem] = useState("");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCatId, setNewCatId] = useState("");
  const [newMfg, setNewMfg] = useState("Bosch");
  const [newQuality, setNewQuality] = useState("Orijinal OEM");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("10");
  const [addingPart, setAddingPart] = useState(false);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [inqRes, ordRes, partRes, catRes] = await Promise.all([
        fetch("/api/inquiries", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/parts?limit=48", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      if (inqRes.ok) {
        const d = await inqRes.json();
        setInquiries(d.inquiries ?? []);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders ?? []);
      }
      if (partRes.ok) {
        const d = await partRes.json();
        setParts(d.items ?? []);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories ?? []);
        if (d.categories?.[0]?.id) {
          setNewCatId((prev) => prev || String(d.categories[0].id));
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated) {
          setAuthedUser(d.username);
          loadAll();
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const d = await res.json();
      if (!res.ok) {
        setLoginError(d.error || "Giriş başarısız.");
        return;
      }
      setAuthedUser(d.username);
      loadAll();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthedUser(null);
    setInquiries([]);
    setOrders([]);
  };

  const updateInquiry = async (
    id: number,
    payload: {
      status?: string;
      quotedPriceTry?: number | null;
      adminNote?: string | null;
    }
  ) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast("Talep güncellendi.");
      loadAll();
    } else {
      showToast("Güncelleme başarısız.", "error");
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast("Sipariş durumu güncellendi.");
      loadAll();
    } else {
      showToast("Durum güncellenemedi.", "error");
    }
  };

  const updatePartQuick = async (
    id: number,
    priceTry: number,
    stockQty: number
  ) => {
    const res = await fetch(`/api/parts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceTry, stockQty }),
    });
    if (res.ok) {
      showToast("Stok ve fiyat güncellendi.");
      loadAll();
    } else {
      showToast("Parça güncellenemedi.", "error");
    }
  };

  const handleCreatePart = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingPart(true);
    try {
      const res = await fetch("/api/parts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: newSku,
          oemNumber: newOem,
          name: newName,
          shortDesc: newDesc,
          categoryId: Number(newCatId),
          manufacturer: newMfg,
          qualityType: newQuality,
          priceTry: Number(newPrice),
          stockQty: Number(newStock),
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || "Parça eklenemedi.", "error");
        return;
      }
      showToast("Yeni yedek parça kataloğa eklendi!");
      setNewSku("");
      setNewOem("");
      setNewName("");
      setNewDesc("");
      setNewPrice("");
      setShowAddPart(false);
      loadAll();
    } finally {
      setAddingPart(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-[#DC2626]" />
      </div>
    );
  }

  if (!authedUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#090B0F] text-white">
              <Lock className="h-5 w-5 text-[#DC2626]" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-950">
              Üçel Oto Yönetim Paneli
            </h1>
            <p className="text-xs text-slate-500">
              Parça taleplerini, siparişleri ve stok fiyatlarını yönetin.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="uceloto"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Şifre
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
              />
            </div>
            {loginError && (
              <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#090B0F] text-sm font-bold text-white hover:bg-[#DC2626] transition cursor-pointer"
            >
              {loginLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Giriş Yap</span>
            </button>
          </form>

          <p className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center font-mono text-[11px] text-slate-500">
            Varsayılan Demo: <strong className="text-slate-800">uceloto</strong>{" "}
            / <strong className="text-slate-800">maslak2026</strong>
          </p>
        </div>
      </div>
    );
  }

  const pendingInquiries = inquiries.filter((i) => i.status === "pending").length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#DC2626]">
            Mağaza Operasyon Merkezi
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            Üçel Oto Yönetim Paneli
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loadingData}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", loadingData && "animate-spin")}
            />
            Yenile
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#090B0F] px-3.5 text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Bekleyen Talep</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-[#DC2626]">
            {pendingInquiries}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Toplam Talep</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-slate-950">
            {inquiries.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Siparişler</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-slate-950">
            {orders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Katalog Parça</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-slate-950">
            {parts.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          {
            id: "inquiries",
            label: `Parça Talepleri (${inquiries.length})`,
            icon: MessageSquareText,
          },
          {
            id: "orders",
            label: `Siparişler (${orders.length})`,
            icon: ShoppingBag,
          },
          { id: "parts", label: `Stok & Parçalar (${parts.length})`, icon: Package },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setTab(t.id as "inquiries" | "orders" | "parts")
              }
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer",
                tab === t.id
                  ? "bg-[#090B0F] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {tab === "inquiries" && (
        <div className="space-y-4">
          {inquiries.map((inq) => {
            const meta =
              INQUIRY_STATUS_META[inq.status] || INQUIRY_STATUS_META.pending;
            return (
              <InquiryRow
                key={inq.id}
                inq={inq}
                meta={meta}
                onSave={updateInquiry}
              />
            );
          })}
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((ord) => {
            const meta = ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.new;
            return (
              <div
                key={ord.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-extrabold text-slate-950">
                        {ord.orderNumber}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {ord.customerName} ·{" "}
                      <span className="font-mono">{ord.phone}</span> ·{" "}
                      {formatDateTr(ord.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg font-extrabold text-slate-950 mr-2">
                      {formatPriceTry(ord.totalTry)}
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold"
                    >
                      {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="text-xs text-slate-600">
                  <strong>Adres:</strong> {ord.address} ({ord.deliveryMethod})
                  {ord.vehicleNote ? ` · Araç Notu: ${ord.vehicleNote}` : ""}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ord.items.map((it) => (
                    <span
                      key={it.id}
                      className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
                    >
                      {it.partName} (x{it.quantity}) —{" "}
                      <strong className="font-mono">
                        {formatPriceTry(it.lineTotalTry)}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "parts" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddPart((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Yeni Yedek Parça Ekle
            </button>
          </div>

          {showAddPart && (
            <form
              onSubmit={handleCreatePart}
              className="rounded-2xl border border-slate-200 bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                required
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="Stok Kodu (Örn: UCL-9001) *"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs"
              />
              <input
                required
                value={newOem}
                onChange={(e) => setNewOem(e.target.value)}
                placeholder="OEM Kodu *"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs"
              />
              <select
                value={newCatId}
                onChange={(e) => setNewCatId(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Parça Adı *"
                className="sm:col-span-2 h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs"
              />
              <input
                required
                value={newMfg}
                onChange={(e) => setNewMfg(e.target.value)}
                placeholder="Üretici (Bosch, Brembo...) *"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs"
              />
              <input
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Kısa Açıklama *"
                className="sm:col-span-3 h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs"
              />
              <select
                value={newQuality}
                onChange={(e) => setNewQuality(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs"
              >
                <option value="Orijinal OEM">Orijinal OEM</option>
                <option value="A+ Eşdeğer">A+ Eşdeğer</option>
                <option value="Performans">Performans</option>
              </select>
              <input
                required
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Fiyat (TL) *"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs"
              />
              <input
                required
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stok Adedi *"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs"
              />
              <button
                type="submit"
                disabled={addingPart}
                className="sm:col-span-3 h-10 rounded-xl bg-[#090B0F] text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
              >
                {addingPart ? "Kaydediliyor..." : "Kataloğa Kaydet"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="p-3.5">SKU / OEM</th>
                  <th className="p-3.5">Parça</th>
                  <th className="p-3.5">Üretici</th>
                  <th className="p-3.5">Fiyat (₺)</th>
                  <th className="p-3.5">Stok</th>
                  <th className="p-3.5">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parts.map((p) => (
                  <PartStockRow key={p.id} part={p} onSave={updatePartQuick} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function InquiryRow({
  inq,
  meta,
  onSave,
}: {
  inq: AdminInquiry;
  meta: { label: string; color: string; bg: string };
  onSave: (
    id: number,
    p: { status?: string; quotedPriceTry?: number | null; adminNote?: string | null }
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState(inq.status);
  const [price, setPrice] = useState(
    inq.quotedPriceTry ? String(inq.quotedPriceTry) : ""
  );
  const [note, setNote] = useState(inq.adminNote ?? "");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-extrabold text-slate-950">
              {inq.trackingCode}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.color}`}
            >
              {meta.label}
            </span>
            <span className="text-[11px] text-slate-400">
              {formatDateTr(inq.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {inq.customerName} ·{" "}
            <span className="font-mono text-slate-700">{inq.phone}</span>
          </p>
          <p className="text-xs text-slate-500">
            Araç:{" "}
            {[inq.brandName, inq.modelName, inq.modelYear]
              .filter(Boolean)
              .join(" ") || "-"}{" "}
            {inq.vinNumber ? `· Şasi: ${inq.vinNumber}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${inq.phone.replace(/\s+/g, "")}`}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-100 px-3 text-xs font-bold text-slate-800 hover:bg-slate-200"
          >
            <Phone className="h-3 w-3" />
            Ara
          </a>
          <a
            href={(() => {
              const digits = inq.phone.replace(/\D/g, "");
              const waNum = digits.startsWith("90")
                ? digits
                : digits.startsWith("0")
                  ? `9${digits}`
                  : `90${digits}`;
              const text = encodeURIComponent(
                `Merhaba ${inq.customerName}, Üçel Oto'dan ${inq.trackingCode} numaralı parça talebiniz için yazıyoruz.`
              );
              return digits.length >= 10
                ? `https://wa.me/${waNum}?text=${text}`
                : buildWhatsAppUrl();
            })()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#16A34A] px-3 text-xs font-bold text-white hover:bg-[#15803D]"
          >
            <WhatsAppIcon className="h-3 w-3" />
            WhatsApp
          </a>
        </div>
      </div>

      <p className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-800">
        {inq.partDescription}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="sm:col-span-3 h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold"
        >
          {Object.entries(INQUIRY_STATUS_META).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Teklif Fiyatı (₺)"
          className="sm:col-span-2 h-9 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Müşteriye görünecek uzman notu..."
          className="sm:col-span-5 h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
        />
        <button
          type="button"
          onClick={() =>
            onSave(inq.id, {
              status,
              quotedPriceTry: price ? Number(price) : null,
              adminNote: note || null,
            })
          }
          className="sm:col-span-2 inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[#090B0F] text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          Kaydet
        </button>
      </div>
    </div>
  );
}

function PartStockRow({
  part,
  onSave,
}: {
  part: PartDTO;
  onSave: (id: number, price: number, stock: number) => Promise<void>;
}) {
  const [price, setPrice] = useState(String(part.priceTry));
  const [stock, setStock] = useState(String(part.stockQty));

  return (
    <tr className="hover:bg-slate-50">
      <td className="p-3 font-mono whitespace-nowrap">
        <div className="font-bold text-slate-900">{part.sku}</div>
        <div className="text-[11px] text-slate-500">{part.oemNumber}</div>
      </td>
      <td className="p-3 font-semibold text-slate-900 max-w-xs truncate">
        {part.name}
      </td>
      <td className="p-3 text-slate-600 whitespace-nowrap">
        {part.manufacturer}
      </td>
      <td className="p-3">
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="h-8 w-24 rounded-lg border border-slate-200 px-2 font-mono text-xs"
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="h-8 w-18 rounded-lg border border-slate-200 px-2 font-mono text-xs"
        />
      </td>
      <td className="p-3">
        <button
          type="button"
          onClick={() => onSave(part.id, Number(price), Number(stock))}
          className="rounded-lg bg-[#090B0F] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#DC2626] cursor-pointer"
        >
          Güncelle
        </button>
      </td>
    </tr>
  );
}
