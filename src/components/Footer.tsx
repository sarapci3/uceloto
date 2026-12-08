import React from "react";
import Link from "next/link";
import { Award, BadgeCheck, Clock, Lock, Mail, MapPin, Phone, ShieldCheck, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { SITE, buildWhatsAppUrl } from "@/lib/constants";

const FOOTER_CATEGORIES = [
  { label: "Fren Sistemi", href: "/parcalar?category=fren-sistemi" },
  { label: "Motor & Turbo", href: "/parcalar?category=motor-turbo" },
  { label: "Filtre & Bakım Setleri", href: "/parcalar?category=filtre-bakim" },
  { label: "Süspansiyon & Ön Takım", href: "/parcalar?category=suspansiyon-on-takim" },
  { label: "Aydınlatma & Far", href: "/parcalar?category=aydinlatma-far" },
  { label: "Kaporta & Dış Aksam", href: "/parcalar?category=kaporta-dis-aksam" },
  { label: "Elektrik & Sensör", href: "/parcalar?category=elektrik-sensor" },
  { label: "Soğutma & Klima", href: "/parcalar?category=sogutma-klima" },
  { label: "Motor İçi & Takım", href: "/parcalar?category=motor-ici" },
  { label: "Şanzıman & Aktarma", href: "/parcalar?category=sanziman-aktarma" },
  { label: "Egzoz & Emisyon", href: "/parcalar?category=egzoz-emisyon" },
  { label: "Direksiyon & Fren", href: "/parcalar?category=direksiyon-fren" },
  { label: "Sarf, Bakım & Aksesuar", href: "/parcalar?category=sarf-bakim" },
  { label: "İç Donanım & Aksesuar", href: "/parcalar?category=ic-donanim" },
];

const FOOTER_BRANDS = [
  { label: "BMW Yedek Parça", href: "/parcalar?brand=bmw" },
  { label: "Mercedes-Benz", href: "/parcalar?brand=mercedes-benz" },
  { label: "Volkswagen", href: "/parcalar?brand=volkswagen" },
  { label: "Audi", href: "/parcalar?brand=audi" },
  { label: "Renault", href: "/parcalar?brand=renault" },
  { label: "Fiat", href: "/parcalar?brand=fiat" },
  { label: "Toyota", href: "/parcalar?brand=toyota" },
  { label: "Tüm Markalar (99+)", href: "/#markalar" },
];

export function Footer() {
  return (
    <footer className="pb-20 md:pb-0">
      {/* Güven rozetleri — örnek görsellere göre uceloto.com'a uyarlandı.
          Gerçek doğrulama linkleri geldiğinde aşağıdaki href'leri güncelleyin:
          ETBIS_URL, OSS_URL, SSL detay sayfası */}
      <div id="footer-guven" className="bg-[#F6F7F9] border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-7">
          {/* 30. yıl + kayıtlı işletme satırı */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-center sm:text-left">
            <div className="flex items-center gap-3 shrink-0">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 text-[#090B0F] shadow-md ring-2 ring-amber-200"
              >
                <span className="text-[26px] leading-none font-black tracking-tight">
                  30
                </span>
                <span className="text-[10px] leading-none font-extrabold tracking-widest">
                  YIL
                </span>
              </div>
              <div className="text-left leading-tight">
                <p className="text-[10px] font-extrabold tracking-widest text-slate-700">
                  SEKTÖRDE
                </p>
                <p className="text-[10px] font-extrabold tracking-widest text-slate-700">
                  30. YILIMIZ
                </p>
              </div>
            </div>
            <div className="hidden sm:block h-10 w-px bg-slate-300/70" aria-hidden="true" />
            <div>
              <p className="text-sm sm:text-[15px] font-extrabold text-slate-800">
                Kayıtlı ve denetlenen bir işletmeyiz.
              </p>
              <p className="mt-1 flex items-center justify-center sm:justify-start gap-1.5 text-sm text-slate-500">
                <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold text-slate-600">Üçel Oto</span> kuruluşudur
                  <span className="text-slate-400"> — uceloto.com</span>
                </span>
              </p>
            </div>
          </div>

          {/* ETBİS / OSS / SSL rozetleri */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* ETBİS Kaydı — gerçek URL gelince href'i güncelleyin */}
            <a
              href="#footer-guven"
              aria-label="ETBİS Kaydı — doğrulamak için tıklayın (yakında aktif)"
              className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-slate-50"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-red-600">
                <BadgeCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold text-slate-900">
                  ETBİS Kaydı
                </span>
                <span className="block text-xs font-semibold text-sky-700">
                  Doğrulamak için tıklayın
                </span>
              </span>
            </a>
            {/* OSS Üyeliği — gerçek URL gelince href'i güncelleyin */}
            <a
              href="#footer-guven"
              aria-label="OSS Üyeliği — Otomotiv Satış Sonrası Derneği (yakında aktif)"
              className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-slate-50"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-blue-800/80 bg-blue-50 text-blue-900">
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold text-slate-900">
                  OSS Üyeliği
                </span>
                <span className="block text-xs text-slate-500">
                  Otomotiv Satış Sonrası Derneği üyesiyiz
                </span>
              </span>
            </a>
            {/* Güvenli Bağlantı — gerçek URL gelince href'i güncelleyin */}
            <a
              href="#footer-guven"
              aria-label="Güvenli Bağlantı — 256-bit SSL şifreli ödeme (yakında aktif)"
              className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-slate-50"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-emerald-700">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold text-slate-900">
                  Güvenli Bağlantı
                </span>
                <span className="block text-xs text-slate-500">
                  256-bit SSL — şifreli ödeme
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="bg-[#090B0F] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Company Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Maslak Atatürk Oto Sanayi Sitesi&apos;nden tüm marka ve model binek,
              SUV ve hafif ticari araçlar için %100 şasi uyumlu orijinal ve A+
              eşdeğer yedek parça satışı.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-[#DC2626] transition"
              >
                <Phone className="h-3.5 w-3.5" />
                <span className="font-mono">{SITE.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15803D] transition"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp Hattı</span>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Parça Grupları
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_CATEGORIES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Popüler Markalar
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_BRANDS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Maslak Address & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Maslak Merkez Mağaza
            </h3>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span className="leading-relaxed text-slate-300">
                  {SITE.address}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#DC2626] shrink-0" />
                <a
                  href={SITE.phoneHref}
                  className="font-mono text-white font-semibold hover:text-red-400 transition"
                >
                  {SITE.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href={`mailto:${SITE.email}`}
                  className="hover:text-white transition"
                >
                  {SITE.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p>{SITE.workingHours}</p>
                  <p className="text-slate-500">{SITE.sundayHours}</p>
                </div>
              </div>
            </div>
            <a
              href={SITE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition"
            >
              Haritada Yol Tarifi Al
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>
              © 2026 {SITE.companyName} ({SITE.domain}). Tüm hakları saklıdır.
            </span>
          </p>
          <div className="flex items-center gap-5">
            <Link href="/talep-takip" className="hover:text-slate-300 transition">
              Talep Takip
            </Link>
            <Link href="/iletisim" className="hover:text-slate-300 transition">
              İletişim
            </Link>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
