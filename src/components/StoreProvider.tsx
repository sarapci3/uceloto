"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { SavedVehicle } from "@/lib/types";
import { useCart } from "./useCart";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error";
}

interface StoreContextValue extends ReturnType<typeof useCart> {
  savedVehicle: SavedVehicle | null;
  setSavedVehicle: (vehicle: SavedVehicle | null) => void;
  showToast: (message: string, type?: "success" | "error") => void;
  quickSearchOpen: boolean;
  setQuickSearchOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const GARAGE_STORAGE_KEY = "uceloto_saved_vehicle_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [savedVehicle, setSavedVehicleState] = useState<SavedVehicle | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const cart = useCart(showToast);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GARAGE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedVehicle;
        if (parsed?.brandSlug && parsed?.brandName) {
          setSavedVehicleState(parsed);
        }
      }
    } catch {
      // ignore localStorage access error
    }
  }, []);

  const setSavedVehicle = useCallback(
    (vehicle: SavedVehicle | null) => {
      setSavedVehicleState(vehicle);
      try {
        if (vehicle) {
          window.localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(vehicle));
        } else {
          window.localStorage.removeItem(GARAGE_STORAGE_KEY);
        }
      } catch {
        // ignore storage failure
      }
    },
    []
  );

  return (
    <StoreContext.Provider
      value={{
        ...cart,
        savedVehicle,
        setSavedVehicle,
        showToast,
        quickSearchOpen,
        setQuickSearchOpen,
      }}
    >
      {children}

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed top-20 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto animate-slide-up flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
                t.type === "error"
                  ? "bg-red-950/95 text-red-50 border-red-700/60"
                  : "bg-[#090B0F]/95 text-white border-white/15"
              }`}
            >
              {t.type === "error" ? (
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              )}
              <span className="flex-1 leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== t.id))
                }
                className="text-white/60 hover:text-white p-0.5"
                aria-label="Bildirimi kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
