export const SITE = {
  companyName: "Üçel Oto",
  domain: "uceloto.com",
  url: "https://uceloto.com",
  email: "bilgi@uceloto.com",
  phoneDisplay: "0534 686 70 29",
  phoneHref: "tel:+905346867029",
  whatsappNumber: "905346867029",
  address: "Atatürk Oto Sanayi St. 1. Kısım No: 24-25-27 Maslak / İSTANBUL",
  addressShort: "Atatürk Oto Sanayi 1. Kısım No: 24-25-27, Maslak",
  workingHours: "Pazartesi – Cumartesi: 08:30 – 19:00",
  workingHoursShort: "Pzt–Cmt 08:30 – 19:00",
  sundayHours: "Pazar: Kapalı (WhatsApp Talep Aktif)",
  freeShippingThreshold: 3000,
  standardShippingFee: 149,
  motoCourierFee: 250,
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Atat%C3%BCrk+Oto+Sanayi+Sitesi+1.+K%C4%B1s%C4%B1m+No%3A24-25-27+Maslak+%C4%B0stanbul",
  yandexMapsUrl:
    "https://yandex.com.tr/harita/?text=Atat%C3%BCrk%20Oto%20Sanayi%20Sitesi%201.%20K%C4%B1s%C4%B1m%20Maslak%20%C4%B0stanbul",
  coordinates: {
    lat: 41.1136,
    lng: 29.0202,
  },
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    "Merhaba Üçel Oto (uceloto.com), yedek parça fiyat ve stok bilgisi almak istiyorum.";
  const text = encodeURIComponent(message?.trim() || defaultMsg);
  return `https://wa.me/${SITE.whatsappNumber}?text=${text}`;
}

export const INQUIRY_STATUS_META: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: {
    label: "İnceleniyor",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
  },
  quoted: {
    label: "Fiyat Verildi",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
  },
  contacted: {
    label: "İletişime Geçildi",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
  },
  completed: {
    label: "Tamamlandı",
    color: "text-slate-700",
    bg: "bg-slate-100 border-slate-200",
  },
};

export const ORDER_STATUS_META: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  new: {
    label: "Sipariş Alındı",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
  },
  confirmed: {
    label: "Onaylandı & Hazırlanıyor",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
  },
  ready_pickup: {
    label: "Maslak Mağazada Hazır",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
  },
  shipped: {
    label: "Kargoya Verildi",
    color: "text-indigo-700",
    bg: "bg-indigo-50 border-indigo-200",
  },
  completed: {
    label: "Teslim Edildi",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
  },
  cancelled: {
    label: "İptal Edildi",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
  },
};

export const POPULAR_SEARCHES = [
  { label: "BMW 3 Serisi Fren Diski", query: "BMW fren diski" },
  { label: "Golf 7 Bakım Seti", query: "Golf filtre" },
  { label: "Mercedes W205 Far", query: "W205 far" },
  { label: "Fiat Egea Yağ Filtresi", query: "Egea filtre" },
  { label: "Megane 4 Amortisör", query: "Megane amortisör" },
  { label: "OEM: 34116858652", query: "34116858652" },
];
