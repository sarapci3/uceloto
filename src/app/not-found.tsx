import React from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <p className="font-mono text-sm font-extrabold text-[#DC2626]">404</p>
      <h1 className="text-3xl font-extrabold text-slate-950">
        Aradığınız Sayfa Bulunamadı
      </h1>
      <p className="text-sm text-slate-500">
        Aradığınız yedek parça veya sayfa taşınmış olabilir. Aşağıdan tüm
        kataloğumuzda sorgulama yapabilirsiniz.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/parcalar"
          className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-3 text-sm font-bold text-white hover:bg-[#B91C1C]"
        >
          <Search className="h-4 w-4" />
          Parça Sorgula
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
