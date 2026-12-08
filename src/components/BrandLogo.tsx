import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "light",
  compact = false,
  className,
}: BrandLogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DC2626] shadow-sm shadow-red-600/25">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          {/* Precision triple-bar automotive emblem ("Üç-el") */}
          <path
            d="M4.5 7L9.5 17H6.6L3 9.6L4.5 7Z"
            fill="white"
            fillOpacity="0.65"
          />
          <path
            d="M9.8 5.5L15 17H11.9L7.6 7.6L9.8 5.5Z"
            fill="white"
          />
          <path
            d="M15.4 5.5L21 17H17.8L13.3 7.8L15.4 5.5Z"
            fill="white"
            fillOpacity="0.9"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight whitespace-nowrap",
            compact ? "text-[17px]" : "text-[19px]",
            isDarkBg ? "text-white" : "text-[#090B0F]"
          )}
        >
          ÜÇEL <span className="text-[#DC2626]">OTO</span>
        </span>
        <span
          className={cn(
            "font-mono text-[10px] font-medium tracking-[0.14em] uppercase mt-0.5 whitespace-nowrap",
            isDarkBg ? "text-slate-400" : "text-slate-500"
          )}
        >
          uceloto.com
        </span>
      </div>
    </div>
  );
}
