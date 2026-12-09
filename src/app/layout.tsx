import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickSearchModal } from "@/components/QuickSearchModal";
import { FloatingContact } from "@/components/FloatingContact";
import { SITE } from "@/lib/constants";
import Script from "next/script";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.companyName} | Tüm Marka Model Oto Yedek Parça — ${SITE.domain}`,
    template: `%s | ${SITE.companyName} (${SITE.domain})`,
  },
  description: `Üçel Oto (${SITE.domain}) — Maslak Atatürk Oto Sanayi Sitesi 1. Kısım No: 24-25-27. Tüm marka ve model araçlar için anında yedek parça sorgulama, OEM & şasi uyumlu orijinal ve A+ eşdeğer parçalar. İletişim: ${SITE.phoneDisplay}.`,
  keywords: [
    "oto yedek parça",
    "Üçel Oto",
    "uceloto.com",
    "Maslak oto yedek parça",
    "Atatürk Oto Sanayi yedek parça",
    "OEM parça sorgulama",
    "şasi numarası ile yedek parça",
    "tüm marka model yedek parça",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090B0F",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="tr"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111827] font-sans antialiased selection:bg-[#DC2626] selection:text-white">
        <StoreProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickSearchModal />
          <FloatingContact />
        </StoreProvider>
        <Script
  src="https://www.googletagmanager.com/gtm.js?id=GTM-MXV6WGKW"
  strategy="afterInteractive"
/>
<Script id="google-tag-init" strategy="afterInteractive">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', 'G-MXV6WGKW');
  `}
</Script>
      </body>
    </html>
  );
}
