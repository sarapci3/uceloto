"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CartItemDTO } from "@/lib/types";
import { MAX_CART_LINES, MAX_ITEM_QUANTITY, quantityLimit, type CartLineInput, type CheckoutSelection } from "@/lib/cart-policy";

const CACHE = "uceloto_cart_v2";
const LEGACY_ID = "uceloto_cart_session_v1";
const LEGACY_ITEMS = "uceloto_cart_items_v1";
type Snapshot = { sessionId: string | null; items: CartItemDTO[] };
const empty: Snapshot = { sessionId: null, items: [] };
const validId = (s: unknown): s is string => typeof s === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(s);

function validItems(items: unknown): items is CartItemDTO[] {
  return Array.isArray(items) && items.every(item => item && Number.isSafeInteger(item.partId) && item.partId > 0
    && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= MAX_ITEM_QUANTITY
    && item.part?.id === item.partId && typeof item.part.name === "string" && typeof item.part.slug === "string"
    && typeof item.part.imageUrl === "string" && Number.isFinite(item.part.priceTry) && Number.isFinite(item.part.stockQty));
}

function readCache(): Snapshot | null {
  try {
    const stored = localStorage.getItem(CACHE);
    if (stored) {
      const data = JSON.parse(stored);
      if (validItems(data?.items)) return { sessionId: validId(data.sessionId) ? data.sessionId : null, items: data.items };
    }
    const sid = localStorage.getItem(LEGACY_ID);
    const items = JSON.parse(localStorage.getItem(LEGACY_ITEMS) || "[]");
    return validItems(items) && (sid || items.length) ? { sessionId: validId(sid) ? sid : null, items } : null;
  } catch { return null; }
}

function writeCache(data: Snapshot) {
  try {
    // One write associates the entire selection with its owner, even when a tab reloads.
    localStorage.setItem(CACHE, JSON.stringify(data));
    localStorage.removeItem(LEGACY_ID);
    localStorage.removeItem(LEGACY_ITEMS);
    return true;
  } catch { return false; }
}

function lines(items: CartItemDTO[]): CartLineInput[] {
  return items.map(({ partId, quantity }) => ({ partId, quantity }));
}

async function sync(action: "restore" | "save", sessionId: string | null, items: CartLineInput[]): Promise<Snapshot> {
  const res = await fetch("/api/cart", {
    method: "POST", credentials: "same-origin", cache: "no-store",
    headers: { "Content-Type": "application/json", ...(sessionId ? { "x-cart-session": sessionId } : {}) },
    body: JSON.stringify({ action, cartSessionId: sessionId, items }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Sepet kaydedilemedi.");
  if (!validId(data.sessionId) || !validItems(data.items)) throw new Error("Sepet yanıtı doğrulanamadı.");
  const received = new Set(data.items.map((item: CartItemDTO) => item.partId));
  if (action === "save" && (received.size !== items.length || items.some(item => !received.has(item.partId)))) {
    // A partial response must never erase confirmed lines from the browser copy.
    throw new Error("Sepetin tamamı doğrulanamadı. Önceki ürünleriniz korundu; tekrar deneyin.");
  }
  return { sessionId: data.sessionId, items: data.items };
}

// Serialize read-modify-write across tabs where supported; the per-provider queue
// below is sufficient when storage/locks are blocked by an embedded preview.
async function withBrowserLock<T>(fn: () => Promise<T>): Promise<T> {
  let entered = false;
  try {
    if (navigator.locks) return await navigator.locks.request(CACHE, async () => { entered = true; return fn(); });
  } catch (err) { if (entered) throw err; }
  return fn();
}

export function useCart(notify: (message: string, kind?: "success" | "error") => void) {
  const [snapshot, setSnapshot] = useState<Snapshot>(empty);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const current = useRef<Snapshot>(empty);
  const initialized = useRef(false);
  const diskCurrent = useRef(true);
  const latest = useCallback(() => (diskCurrent.current ? readCache() : null) ?? current.current, []);
  const tail = useRef<Promise<unknown>>(Promise.resolve());

  const enqueue = useCallback(<T,>(job: () => Promise<T>) => {
    const operation = tail.current.then(() => withBrowserLock(job));
    tail.current = operation.catch(() => undefined);
    return operation;
  }, []);
  const commit = useCallback((data: Snapshot, persist = true) => {
    current.current = data;
    setSnapshot(data);
    if (persist) diskCurrent.current = writeCache(data);
  }, []);
  const hydrate = useCallback(async () => {
    if (initialized.current) return;
    const local = readCache() ?? current.current;
    commit(local, false);
    try { commit(await sync("restore", local.sessionId, lines(local.items))); }
    catch { /* Keep the last confirmed selection if this read fails. */ }
    finally { initialized.current = true; setCartReady(true); }
  }, [commit]);

  useEffect(() => {
    void enqueue(hydrate);
    function onStorage(event: StorageEvent) {
      if (event.key === CACHE) void enqueue(async () => { const data = readCache(); if (data) commit(data, false); });
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [enqueue, hydrate, commit]);

  const change = useCallback(async (kind: "add" | "set", partId: number, quantity: number, open = false) => {
    setPending(n => n + 1);
    try {
      await enqueue(async () => {
        await hydrate();
        const previous = latest();
        const quantities = new Map(previous.items.map(item => [item.partId, item.quantity]));
        const previousQty = quantities.get(partId) ?? 0;
        const requestedQty = kind === "add" ? previousQty + quantity : quantity;
        if (requestedQty <= 0) quantities.delete(partId);
        else quantities.set(partId, Math.min(MAX_ITEM_QUANTITY, requestedQty));
        if (quantities.size > MAX_CART_LINES) throw new Error(`Bir siparişte en fazla ${MAX_CART_LINES} farklı parça olabilir.`);
        const desired = Array.from(quantities, ([id, qty]) => ({ partId: id, quantity: qty }));
        const saved = await sync("save", previous.sessionId, desired);
        commit(saved);
        const row = saved.items.find(item => item.partId === partId);
        if (row && row.quantity < requestedQty) notify(`Bu parçadan sepetinize en fazla ${quantityLimit(row.part.stockQty)} adet eklenebilir.`, "error");
        else if (kind === "add") notify(previousQty ? "Parçanın sepetinizdeki adedi artırıldı." : "Parça sepetinize eklendi.");
        else if (!requestedQty) notify("Ürün sepetten çıkarıldı.");
        if (open) setCartOpen(true);
      });
      return true;
    } catch (err) {
      notify(err instanceof Error && !(err instanceof TypeError) ? err.message : "Sepet kaydedilemedi. Lütfen tekrar deneyin.", "error");
      return false;
    } finally { setPending(n => n - 1); }
  }, [enqueue, hydrate, commit, notify, latest]);

  const prepareCheckout = useCallback((): Promise<CheckoutSelection> => enqueue(async () => {
    await hydrate();
    const data = latest();
    commit(data, false);
    // Use exactly the latest confirmed lines. The order route prices them from PostgreSQL.
    return { sessionId: data.sessionId, items: lines(data.items) };
  }), [enqueue, hydrate, commit, latest]);

  const clearLocalCart = useCallback(() => commit({ sessionId: current.current.sessionId, items: [] }), [commit]);

  return {
    cartItems: snapshot.items,
    totalQuantity: snapshot.items.reduce((sum, i) => sum + i.quantity, 0),
    subtotalTry: snapshot.items.reduce((sum, i) => sum + i.quantity * i.part.priceTry, 0),
    cartLoading: pending > 0, cartReady, cartOpen, setCartOpen,
    addToCart: (id: number, qty = 1, open = true) => change("add", id, qty, open),
    updateCartQty: async (id: number, qty: number) => { await change("set", id, qty); },
    removeFromCart: async (id: number) => { await change("set", id, 0); },
    prepareCheckout, clearLocalCart,
  };
}
