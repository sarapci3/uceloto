/**
 * Üçel Oto — genişletilmiş yedek parça kataloğu (demo/başlangıç verisi)
 *
 * Fiyat politikası: Her ürünün "piyasa fiyatı" (compareAt) belirlenir ve
 * Üçel Oto satış fiyatı piyasa fiyatının %20 altındadır (piyasa × 0,80).
 * OEM numaraları ve fiyatlar örnek veridir; yönetim panelinden gerçek
 * stok/fiyat bilgileriyle güncellenebilir.
 */

export interface SeedPartInput {
  sku: string;
  oem: string;
  cross?: string;
  name: string;
  category: string;
  manufacturer: string;
  quality: "Orijinal OEM" | "A+ Eşdeğer" | "Performans";
  price: number;
  compareAt?: number;
  stock: number;
  warranty?: number;
  featured?: boolean;
  bestSeller?: boolean;
  shortDesc: string;
  description: string;
  specs: Record<string, string>;
  image?: string;
  fitments: Array<{
    brand: string;
    /** Model slug. Boş bırakılırsa markanın tüm modelleri için uyumluluk kurulur. */
    model?: string;
    yearStart: number;
    yearEnd: number;
    engine?: string;
  }>;
}

/* ------------------------------------------------------------------ */
/* Fiyat yardımcıları                                                  */
/* ------------------------------------------------------------------ */

export const DISCOUNT_RATE = 0.2;

/** Piyasa fiyatı: 50 TL'ye yukarı yuvarlanır (örn. 1.000 TL). */
export function marketPriceOf(p: { price: number; compareAt?: number }): number {
  const base = p.compareAt ?? p.price;
  return Math.ceil(base / 50) * 50;
}

/** Üçel Oto fiyatı: piyasa fiyatının %20 altı (örn. 1.000 → 800). */
export function ourPriceOf(marketTry: number): number {
  return Math.round(marketTry * (1 - DISCOUNT_RATE));
}

/* ------------------------------------------------------------------ */
/* Görsel eşleştirme                                                   */
/* ------------------------------------------------------------------ */

export const CATEGORY_IMAGES: Record<string, string> = {
  "fren-sistemi": "/images/products/fren-set.jpg",
  "motor-turbo": "/images/products/motor-set.jpg",
  "filtre-bakim": "/images/products/filtre-set.jpg",
  "suspansiyon-on-takim": "/images/products/suspansiyon-set.jpg",
  "aydinlatma-far": "/images/products/far.jpg",
  "kaporta-dis-aksam": "/images/products/kaporta-set.jpg",
  "elektrik-sensor": "/images/products/elektrik-set.jpg",
  "sogutma-klima": "/images/products/sogutma-set.jpg",
  "motor-ici": "/images/products/motor-set.jpg",
  "sanziman-aktarma": "/images/products/suspansiyon-set.jpg",
  "egzoz-emisyon": "/images/products/motor-set.jpg",
  "direksiyon-fren": "/images/products/fren-set.jpg",
  "lastik-jant": "/images/products/kaporta-set.jpg",
  "sarf-bakim": "/images/products/filtre-set.jpg",
  "ic-donanim": "/images/products/kaporta-set.jpg",
};

const img = (key: string) => `/images/products/${key}.jpg`;

/** Parça adına göre en uygun stüdyo ürün fotoğrafını seçer. */
export function resolveImage(name: string, category: string): string {
  const n = name.toLocaleLowerCase("tr-TR");
  const right = /sağ/.test(n);
  const left = /\bsol\b/.test(n);

  if (/debriyaj/.test(n)) return img("motor-set");
  if (/turbo/.test(n)) return img("motor-set");
  if (/triger|v kayış/.test(n)) return img("triger");
  if (/fren diski/.test(n)) return img("fren-disk");
  if (/kaliper/.test(n)) return img("fren-kaliper");
  if (/balata/.test(n)) return img("fren-set");
  if (/filtre/.test(n)) return img("filtre-set");
  if (/amortisör/.test(n)) return img(right ? "amortisor-r" : "amortisor");
  if (/salıncak|z-rot|rot başı|rotil/.test(n))
    return img(right ? "salincak-r" : "salincak");
  if (/(^|\s)far(\s|$)/.test(n)) return img(right ? "far-r" : "far");
  if (/panjur/.test(n)) return img("panjur");
  if (/ayna/.test(n)) return img(left ? "ayna-l" : "ayna");
  if (/bobin/.test(n)) return img("bobin");
  if (/dinamo|alternatör/.test(n)) return img("alternator");
  if (/piston|segman|krank|biyel|supap|eksantrik|conta|yağ pompası|karter/.test(n))
    return img("motor-set");
  if (/aks|şaft|diferansiyel|şanzıman|vites|kavrama|mekatronik/.test(n))
    return img("suspansiyon-set");
  if (/egzoz|katalitik|partikül|dpf|egr|manifold|susturucu|fleks/.test(n))
    return img("motor-set");
  if (/direksiyon|kremayer|servo|ana merkez/.test(n))
    return img("fren-set");
  if (/jant|bijon|lastik|tpms/.test(n)) return img("kaporta-set");
  if (/yağ|antifriz|likit|akü|silecek|paspas|sprey/.test(n))
    return img("filtre-set");
  if (/koltuk|torpido|kapı döşeme|konsol|multimedya|kamera|alarm/.test(n))
    return img("kaporta-set");
  if (/enjektör|yakıt pompası|hava akış|ateşleme|buji/.test(n))
    return img("elektrik-set");
  if (/beyin|ecu|abs|airbag|gösterge|modül/.test(n)) return img("elektrik-set");

  return CATEGORY_IMAGES[category] ?? img("fren-set");
}

/* ------------------------------------------------------------------ */
/* Araç grupları                                                       */
/* ------------------------------------------------------------------ */

type Fit = [brand: string, model: string, from: number, to: number];

interface App {
  label: string;
  short: string;
  tier: number; // fiyat çarpanı (ekonomik 0.75 → premium 2.3)
  oem: string; // OEM numarası ön eki
  fit: Fit[];
}

const APPS: Record<string, App> = {
  vag: {
    label: "VW Golf 7-8 / Passat B8 / Polo / Tiguan, Audi A3 / A4, Skoda Octavia / Superb, Seat Leon / Ateca, Cupra Formentor",
    short: "VW Golf / Passat / Audi A3 / Octavia",
    tier: 1.25,
    oem: "5Q0",
    fit: [
      ["volkswagen", "golf-7", 2012, 2020],
      ["volkswagen", "golf-8", 2020, 2026],
      ["volkswagen", "passat-b8", 2015, 2024],
      ["audi", "a3", 2013, 2026],
      ["skoda", "octavia", 2013, 2026],
      ["seat", "leon", 2013, 2025],
      ["volkswagen", "polo-aw", 2017, 2026],
      ["volkswagen", "tiguan", 2016, 2026],
      ["audi", "a4-b9", 2016, 2025],
      ["skoda", "superb", 2015, 2026],
      ["seat", "ateca", 2016, 2025],
      ["cupra", "formentor", 2020, 2026],
    ],
  },
  bmw: {
    label: "BMW 1 Serisi / 3 Serisi (F30, G20) / 5 Serisi (G30)",
    short: "BMW 1-3-5 Serisi",
    tier: 2.1,
    oem: "3411",
    fit: [
      ["bmw", "3-serisi-f30", 2012, 2019],
      ["bmw", "3-serisi-g20", 2019, 2026],
      ["bmw", "1-serisi", 2012, 2025],
      ["bmw", "5-serisi-g30", 2017, 2024],
    ],
  },
  mb: {
    label: "Mercedes-Benz C Serisi (W205, W206) / E Serisi (W213) / A Serisi (W177)",
    short: "Mercedes C / E / A Serisi",
    tier: 2.3,
    oem: "A205",
    fit: [
      ["mercedes-benz", "c-serisi-w205", 2014, 2021],
      ["mercedes-benz", "c-serisi-w206", 2021, 2026],
      ["mercedes-benz", "e-serisi-w213", 2016, 2024],
      ["mercedes-benz", "a-serisi-w177", 2018, 2026],
    ],
  },
  ren: {
    label: "Renault Megane 4 / Clio 5 / Dacia Duster / Nissan Qashqai",
    short: "Renault Megane / Clio / Duster / Qashqai",
    tier: 0.95,
    oem: "4020",
    fit: [
      ["renault", "megane-4", 2016, 2026],
      ["renault", "clio-5", 2019, 2026],
      ["dacia", "duster", 2014, 2026],
      ["nissan", "qashqai", 2014, 2026],
      ["nissan", "juke", 2019, 2026],
      ["dacia", "sandero-stepway", 2020, 2026],
    ],
  },
  fiat: {
    label: "Fiat Egea / Egea Cross / Doblo",
    short: "Fiat Egea / Egea Cross / Doblo",
    tier: 0.75,
    oem: "5200",
    fit: [
      ["fiat", "egea", 2015, 2026],
      ["fiat", "egea-cross", 2021, 2026],
      ["fiat", "doblo", 2011, 2025],
    ],
  },
  toy: {
    label: "Toyota Corolla / C-HR / Yaris",
    short: "Toyota Corolla / C-HR / Yaris",
    tier: 1.05,
    oem: "0446",
    fit: [
      ["toyota", "corolla", 2014, 2026],
      ["toyota", "c-hr", 2017, 2026],
      ["toyota", "yaris", 2019, 2026],
    ],
  },
  ford: {
    label: "Ford Focus / Kuga / Transit Courier",
    short: "Ford Focus / Kuga / Courier",
    tier: 1.0,
    oem: "1805",
    fit: [
      ["ford", "focus", 2012, 2025],
      ["ford", "kuga", 2017, 2026],
      ["ford", "transit-courier", 2014, 2026],
    ],
  },
  hyu: {
    label: "Hyundai Tucson / i20 / Elantra ve Kia Sportage / Stonic",
    short: "Hyundai Tucson / i20 / Kia Sportage",
    tier: 0.95,
    oem: "5810",
    fit: [
      ["hyundai", "tucson", 2015, 2026],
      ["hyundai", "i20", 2015, 2026],
      ["hyundai", "elantra", 2016, 2025],
      ["kia", "sportage", 2016, 2026],
      ["kia", "stonic", 2018, 2026],
    ],
  },
  hon: {
    label: "Honda Civic / CR-V",
    short: "Honda Civic / CR-V",
    tier: 1.1,
    oem: "4560",
    fit: [
      ["honda", "civic", 2016, 2026],
      ["honda", "cr-v", 2017, 2026],
    ],
  },
  peu: {
    label: "Peugeot 308 / 2008 / 3008, Opel Astra / Corsa ve Citroën C4",
    short: "Peugeot 308 / 3008 / Opel Astra",
    tier: 0.95,
    oem: "1609",
    fit: [
      ["peugeot", "308", 2014, 2026],
      ["peugeot", "2008", 2019, 2026],
      ["peugeot", "3008", 2016, 2025],
      ["opel", "astra", 2016, 2026],
      ["opel", "corsa-f", 2019, 2026],
      ["citroen", "c4", 2020, 2026],
      ["citroen", "c5-aircross", 2019, 2026],
      ["opel", "mokka", 2018, 2026],
    ],
  },
  vol: {
    label: "Volvo XC40 / XC60",
    short: "Volvo XC40 / XC60",
    tier: 2.0,
    oem: "3140",
    fit: [
      ["volvo", "xc40", 2018, 2026],
      ["volvo", "xc60", 2017, 2026],
    ],
  },
  mazda: {
    label: "Mazda CX-5",
    short: "Mazda CX-5",
    tier: 1.1,
    oem: "KD45",
    fit: [["mazda", "cx-5", 2017, 2025]],
  },
  suz: {
    label: "Suzuki Vitara",
    short: "Suzuki Vitara",
    tier: 0.95,
    oem: "5510",
    fit: [["suzuki", "vitara", 2015, 2026]],
  },
  por: {
    label: "Porsche Macan / Cayenne",
    short: "Porsche Macan / Cayenne",
    tier: 3.2,
    oem: "95B6",
    fit: [
      ["porsche", "macan", 2014, 2025],
      ["porsche", "cayenne", 2018, 2026],
    ],
  },
  lr: {
    label: "Land Rover Range Rover Evoque",
    short: "Land Rover Evoque",
    tier: 2.6,
    oem: "LR13",
    fit: [["land-rover", "evoque", 2016, 2026]],
  },
};

/* ------------------------------------------------------------------ */
/* Parça aileleri                                                      */
/* ------------------------------------------------------------------ */

export interface Family {
  title: string;
  category: string;
  sku: string; // SKU kategori kodu
  code: string; // OEM numarası orta kısmı
  base: number; // tier 1.0 için piyasa fiyatı (TL)
  manu: string[];
  quality: "Orijinal OEM" | "A+ Eşdeğer" | "Performans";
  blurb: string;
  desc: string;
  specs: Record<string, string>;
  engine?: string;
  sides?: boolean;
  best?: boolean;
  warranty?: number;
}

export const FAMILIES: Record<string, Family> = {
  onDisk: {
    title: "Ön Fren Diski Takımı (2 Adet)",
    category: "fren-sistemi",
    sku: "FRN",
    code: "615",
    base: 3200,
    manu: ["Brembo", "Bosch", "ATE", "TRW", "Zimmermann"],
    quality: "A+ Eşdeğer",
    blurb: "ısıl çatlamaya dayanıklı, titreşimsiz ve sessiz ön fren diski seti.",
    desc: "Yüksek karbonlu dökümden, içten havalandırmalı ve anti-korozyon kaplamalıdır. Sağ ve sol aks için 2 adet disk içerir.",
    specs: { Konum: "Ön Aks (2 Adet)", Tip: "İçten Havalandırmalı", Kaplama: "Anti-Korozyon", Sertifika: "ECE-R90" },
    best: true,
  },
  arkaDisk: {
    title: "Arka Fren Diski Takımı (2 Adet)",
    category: "fren-sistemi",
    sku: "FRN",
    code: "616",
    base: 2400,
    manu: ["Bosch", "ATE", "TRW", "Brembo"],
    quality: "A+ Eşdeğer",
    blurb: "kısa fren mesafesi sağlayan arka aks fren diski seti.",
    desc: "Arka aks için üretilmiş, yüzey işlemli ve balanslı fren diski çiftidir. Balata ile birlikte değiştirilmesi önerilir.",
    specs: { Konum: "Arka Aks (2 Adet)", Tip: "Dolu / Havalandırmalı", Kaplama: "Anti-Korozyon", Sertifika: "ECE-R90" },
  },
  onBalata: {
    title: "Ön Fren Balata Takımı",
    category: "fren-sistemi",
    sku: "FRN",
    code: "698",
    base: 1250,
    manu: ["Bosch", "Brembo", "TRW", "Ferodo", "Textar"],
    quality: "A+ Eşdeğer",
    blurb: "düşük toz üreten, sessiz ve güçlü ön fren balatası.",
    desc: "Seramik katkılı sürtünme malzemesi ve ses önleyici şimlerle gelir. Aşınma ikaz sensörü uyumludur.",
    specs: { Konum: "Ön Aks", Malzeme: "Düşük Metalik / Seramik", "Aşınma İkazı": "Sensör Uyumlu", Sertifika: "ECE-R90" },
    best: true,
  },
  arkaBalata: {
    title: "Arka Fren Balata Takımı",
    category: "fren-sistemi",
    sku: "FRN",
    code: "699",
    base: 950,
    manu: ["Bosch", "Brembo", "TRW", "Ferodo"],
    quality: "A+ Eşdeğer",
    blurb: "uzun ömürlü ve sessiz arka fren balata seti.",
    desc: "Arka aks için üretilmiş, dengeli frenleme sağlayan balata takımıdır. Montaj aparatları dahildir.",
    specs: { Konum: "Arka Aks", Malzeme: "Seramik Katkılı", Sertifika: "ECE-R90" },
  },
  kaliper: {
    title: "Ön Fren Kaliperi (Pistonlu, Komple)",
    category: "fren-sistemi",
    sku: "FRN",
    code: "644",
    base: 3600,
    manu: ["Brembo", "TRW", "ATE", "Bosch"],
    quality: "Orijinal OEM",
    blurb: "komple pistonlu, contalı ve havalandırma vidalı ön fren kaliperi.",
    desc: "Fabrika ayarlarında yeniden işlenmiş piston yuvaları ve yeni contalarla gelir. Sızdırmazlık testlidir.",
    specs: { Konum: "Ön Aks", Piston: "Çift Piston", Durum: "Sıfır / Komple" },
  },
  triger: {
    title: "Triger Kayışı + Gergi Rulman Seti",
    category: "motor-turbo",
    sku: "MTR",
    code: "130",
    base: 3900,
    manu: ["Continental", "Gates", "SKF", "INA", "Dayco"],
    quality: "Orijinal OEM",
    blurb: "kayış, gergi ve avare rulmanlarından oluşan komple triger seti.",
    desc: "HNBR kauçuk kayış ve yüksek devir dayanımlı rulmanlarla uzun ömürlü zamanlama sağlar. Devirdaim ile birlikte değişim önerilir.",
    specs: { İçerik: "Kayış + Gergi + Avare Rulmanı", Malzeme: "HNBR Kauçuk", Değişim: "90.000 – 120.000 km" },
    best: true,
  },
  debriyaj: {
    title: "Debriyaj Seti (Baskı + Balata + Rulman)",
    category: "motor-turbo",
    sku: "MTR",
    code: "623",
    base: 5600,
    manu: ["LuK", "Sachs", "Valeo", "Exedy"],
    quality: "Orijinal OEM",
    blurb: "yumuşak pedal hissi veren komple debriyaj seti.",
    desc: "Baskı, disk (balata) ve bilyalı rulmandan oluşur. Yüksek tork dayanımı ve kademeli kavrama sağlar.",
    specs: { İçerik: "Baskı + Disk + Bilyalı Rulman", Tip: "Manuel Şanzıman" },
  },
  turbo: {
    title: "Komple Turboşarj",
    category: "motor-turbo",
    sku: "MTR",
    code: "703",
    base: 15500,
    manu: ["Garrett", "Mahle", "BorgWarner", "KKK"],
    quality: "Orijinal OEM",
    blurb: "balans testli, contalı komple turboşarj ünitesi.",
    desc: "Wastegate aktüatörü üzerinde, balanslanmış ve conta seti ile birlikte gönderilir. Sıfır kutuludur.",
    specs: { Soğutma: "Su & Yağ", "Conta Seti": "Dahil", Durum: "Sıfır" },
    engine: "Turbo Benzinli / Dizel",
    warranty: 12,
  },
  vkayis: {
    title: "V Kayış (Alternatör) + Gergi Seti",
    category: "motor-turbo",
    sku: "MTR",
    code: "117",
    base: 1900,
    manu: ["Gates", "Continental", "Dayco", "INA"],
    quality: "A+ Eşdeğer",
    blurb: "kayış ve otomatik gergi rulmanı içeren yardımcı tahrik seti.",
    desc: "Alternatör, klima ve direksiyon pompasını döndüren kayış ve gergi rulmanı seti. Ses ve kayma yapmaz.",
    specs: { İçerik: "Kanallı Kayış + Gergi", Tip: "Poly-V" },
  },
  devirdaim: {
    title: "Devirdaim (Su Pompası) + Conta",
    category: "sogutma-klima",
    sku: "SGT",
    code: "121",
    base: 2400,
    manu: ["Mahle", "SKF", "Graf", "Hepu"],
    quality: "Orijinal OEM",
    blurb: "metal pervaneli, contalı devirdaim pompası.",
    desc: "Hararet ve su eksiltme riskine karşı sızdırmaz rulmanlı ve metal pervaneli yapıdadır. Contası dahildir.",
    specs: { Pervane: "Metal", Conta: "Dahil" },
  },
  yagFiltre: {
    title: "Yağ Filtresi (Orijinal Kalite)",
    category: "filtre-bakim",
    sku: "FLT",
    code: "115",
    base: 300,
    manu: ["Mann-Filter", "Bosch", "Mahle", "Filtron"],
    quality: "Orijinal OEM",
    blurb: "yüksek filtrasyonlu motor yağı filtresi.",
    desc: "Motor aşınmasını azaltan yüksek kapasiteli filtre kağıdına sahiptir. Periyodik bakımda yağ ile birlikte değiştirilir.",
    specs: { Tip: "Kartuş / Yağ Filtresi", Değişim: "10.000 – 15.000 km" },
    best: true,
  },
  havaFiltre: {
    title: "Hava Filtresi",
    category: "filtre-bakim",
    sku: "FLT",
    code: "129",
    base: 420,
    manu: ["Mann-Filter", "Bosch", "Mahle", "Filtron"],
    quality: "Orijinal OEM",
    blurb: "motora temiz hava sağlayan yüksek verimli hava filtresi.",
    desc: "Plise kağıt yapısıyla toz ve partikülleri tutar; yakıt tüketimini ve performansı korur.",
    specs: { Tip: "Panel Hava Filtresi", Değişim: "15.000 – 20.000 km" },
  },
  polen: {
    title: "Karbonlu Polen (Kabin) Filtresi",
    category: "filtre-bakim",
    sku: "FLT",
    code: "647",
    base: 480,
    manu: ["Mann-Filter", "Bosch", "Mahle", "Filtron"],
    quality: "Orijinal OEM",
    blurb: "koku ve partikül tutan aktif karbonlu kabin filtresi.",
    desc: "Polen, toz ve egzoz kokularını tutarak kabin havasını temizler. Klima verimini korur.",
    specs: { Tip: "Aktif Karbonlu", Değişim: "15.000 km / Yılda 1" },
    best: true,
  },
  yakit: {
    title: "Yakıt (Mazot) Filtresi",
    category: "filtre-bakim",
    sku: "FLT",
    code: "201",
    base: 700,
    manu: ["Mann-Filter", "Bosch", "Mahle", "Filtron"],
    quality: "Orijinal OEM",
    blurb: "enjektörleri koruyan dizel yakıt filtresi.",
    desc: "Yakıttaki su ve partikülleri ayırarak enjektör ve pompa ömrünü uzatır.",
    specs: { Tip: "Dizel Yakıt Filtresi", Değişim: "30.000 km" },
    engine: "Dizel Motorlar",
  },
  bakim: {
    title: "4'lü Periyodik Bakım Filtre Seti",
    category: "filtre-bakim",
    sku: "FLT",
    code: "000",
    base: 1700,
    manu: ["Mann-Filter", "Bosch", "Mahle"],
    quality: "Orijinal OEM",
    blurb: "yağ, hava, polen ve yakıt filtresi dahil eksiksiz bakım seti.",
    desc: "Tek kutuda tüm periyodik bakım filtreleri. Parça uyumsuzluğu riskini ortadan kaldırır.",
    specs: { İçerik: "Yağ + Hava + Polen + Yakıt", Menşei: "Almanya" },
    best: true,
  },
  onAmor: {
    title: "Ön Gazlı Amortisör",
    category: "suspansiyon-on-takim",
    sku: "SUS",
    code: "413",
    base: 2600,
    manu: ["Sachs", "Bilstein", "Monroe", "KYB"],
    quality: "Orijinal OEM",
    blurb: "konforlu sürüş ve güçlü yol tutuş sunan gaz basınçlı ön amortisör.",
    desc: "Çift tüplü gaz basınçlı yapı bozuk yollarda titreşimi emer, viraj stabilitesini artırır. Adet fiyatıdır.",
    specs: { Tip: "Gaz Basınçlı", Konum: "Ön Aks", "Satış Birimi": "1 Adet" },
    sides: true,
    best: true,
  },
  arkaAmor: {
    title: "Arka Gazlı Amortisör",
    category: "suspansiyon-on-takim",
    sku: "SUS",
    code: "512",
    base: 1900,
    manu: ["Sachs", "Bilstein", "Monroe", "KYB"],
    quality: "Orijinal OEM",
    blurb: "arka aks için gaz basınçlı, dayanıklı amortisör.",
    desc: "Arka aks salınımlarını kontrol eder ve fren stabilitesini destekler. Adet fiyatıdır.",
    specs: { Tip: "Gaz Basınçlı", Konum: "Arka Aks", "Satış Birimi": "1 Adet" },
    sides: true,
  },
  salincak: {
    title: "Ön Alt Salıncak (Rotilli & Burçlu)",
    category: "suspansiyon-on-takim",
    sku: "SUS",
    code: "310",
    base: 2500,
    manu: ["Lemförder", "Febi Bilstein", "TRW", "Moog"],
    quality: "Orijinal OEM",
    blurb: "rotil ve burçları takılı, direksiyon hassasiyetini koruyan salıncak.",
    desc: "Dövme/alüminyum gövde, hidrolik burç ve rotil bir arada gelir. Ön takım sesini keser.",
    specs: { Konum: "Ön Alt", İçerik: "Rotil + Burç Dahil", Malzeme: "Alüminyum / Çelik" },
    sides: true,
  },
  rotBasi: {
    title: "Rot Başı + Rotil Takımı",
    category: "suspansiyon-on-takim",
    sku: "SUS",
    code: "321",
    base: 1300,
    manu: ["TRW", "Lemförder", "Febi Bilstein", "Moog"],
    quality: "A+ Eşdeğer",
    blurb: "direksiyon hakimiyetini koruyan rot başı ve rotil takımı.",
    desc: "Toz lastikli, yağlama ömürlü mafsal yapısı sayesinde boşluk ve ses yapmaz.",
    specs: { Konum: "Ön Aks", Paket: "Sağ + Sol Takım" },
  },
  zRot: {
    title: "Ön Z-Rot (Viraj Demir Askı Rotu) Takımı",
    category: "suspansiyon-on-takim",
    sku: "SUS",
    code: "331",
    base: 850,
    manu: ["TRW", "Lemförder", "Febi Bilstein", "Moog"],
    quality: "A+ Eşdeğer",
    blurb: "bozuk yol lokurtusunu gideren sağ/sol z-rot çifti.",
    desc: "Viraj demirini rotilleriyle birlikte askıya bağlar. Güçlendirilmiş mafsal ve somun dahildir.",
    specs: { Paket: "2 Adet (Sağ/Sol)", Somun: "Dahil" },
  },
  far: {
    title: "Ön Far (Komple)",
    category: "aydinlatma-far",
    sku: "AYD",
    code: "941",
    base: 11500,
    manu: ["Hella", "Valeo", "Magneti Marelli", "TYC"],
    quality: "Orijinal OEM",
    blurb: "gündüz ışıklı, komple soketli ve ayar motorlu ön far.",
    desc: "UV korumalı polikarbon camı sararma yapmaz. Soket ve ayak bağlantıları birebir uyumludur, ECE onaylıdır.",
    specs: { Teknoloji: "LED / DRL", "ECE Onayı": "Var", "Far Ayar Motoru": "Dahil" },
    sides: true,
  },
  ayna: {
    title: "Elektrikli Katlanır Yan Ayna (Sinyalli)",
    category: "kaporta-dis-aksam",
    sku: "KPT",
    code: "857",
    base: 4200,
    manu: ["Magneti Marelli", "Van Wezel", "TYC", "Orijinal OEM"],
    quality: "A+ Eşdeğer",
    blurb: "ısıtmalı, katlanır ve LED sinyalli komple yan dikiz aynası.",
    desc: "Asferik, ısıtmalı camı ve elektrikli katlama mekanizmasıyla gelir. Kapağı boyaya hazır astarlıdır.",
    specs: { Özellik: "Katlanır + Isıtmalı + Sinyalli", Kapak: "Boyaya Hazır Astarlı" },
    sides: true,
  },
  panjur: {
    title: "Ön Panjur (Parlak Siyah)",
    category: "kaporta-dis-aksam",
    sku: "KPT",
    code: "853",
    base: 3300,
    manu: ["Orijinal OEM", "TYC", "Van Wezel"],
    quality: "A+ Eşdeğer",
    blurb: "petek desenli, parlak siyah ön ızgara panjur.",
    desc: "Solmaya ve çatlamaya dayanıklı ABS malzemeden, birebir montaj tırnaklı ön panjurdur.",
    specs: { Renk: "Parlak Siyah", Malzeme: "ABS", Montaj: "Birebir Klipsli" },
  },
  bobin: {
    title: "Ateşleme Bobini Takımı",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "905",
    base: 3400,
    manu: ["Bosch", "NGK", "Delphi", "Denso"],
    quality: "Orijinal OEM",
    blurb: "tekleme ve arıza lambası sorununu gideren ateşleme bobini seti.",
    desc: "Isıya dayanıklı epoksi reçine gövdeli bobinler yüksek voltajı kararlı iletir. 4'lü paket.",
    specs: { Paket: "4 Adet Bobin", Voltaj: "12V" },
    engine: "Benzinli Motorlar",
  },
  buji: {
    title: "Buji Takımı (4'lü)",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "601",
    base: 1300,
    manu: ["NGK", "Bosch", "Denso", "Champion"],
    quality: "Orijinal OEM",
    blurb: "yakıt tasarrufu ve kararlı ateşleme sağlayan buji takımı.",
    desc: "İridyum / platin uçlu yapı uzun ömür ve düzgün rölanti sağlar. 4 adet buji içerir.",
    specs: { Paket: "4 Adet", Uç: "Platin / İridyum" },
    engine: "Benzinli Motorlar",
    best: true,
  },
  dinamo: {
    title: "Şarj Dinamosu (Alternatör)",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "231",
    base: 7000,
    manu: ["Valeo", "Bosch", "Denso", "Mahle"],
    quality: "Orijinal OEM",
    blurb: "serbest kasnaklı, yüksek amperli sıfır şarj dinamosu.",
    desc: "Start-Stop uyumlu, düşük ses ve yüksek akım verimi sunan sıfır alternatördür.",
    specs: { Akım: "120 – 150 A", Voltaj: "14 V", Kasnak: "Serbest Dönüşlü", Durum: "Sıfır" },
    warranty: 12,
  },
  mars: {
    title: "Marş Motoru",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "233",
    base: 6400,
    manu: ["Valeo", "Bosch", "Denso", "Mahle"],
    quality: "Orijinal OEM",
    blurb: "güçlü ilk hareket sağlayan sıfır marş motoru.",
    desc: "Redüktörlü yapısı sayesinde soğukta bile hızlı ve sessiz çalıştırma sağlar. Otomatik (selenoid) dahildir.",
    specs: { Voltaj: "12V", Selenoid: "Dahil", Durum: "Sıfır" },
    warranty: 12,
  },
  oksijen: {
    title: "Oksijen (Lambda) Sensörü",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "226",
    base: 2000,
    manu: ["Bosch", "NGK", "Denso", "Delphi"],
    quality: "Orijinal OEM",
    blurb: "yakıt karışımını optimize eden lambda sensörü.",
    desc: "Egzoz gazı oksijen oranını ölçer; motor arıza lambası ve yüksek yakıt tüketimini önler.",
    specs: { Tip: "Geniş Bantlı / Zirkonyum", Konnektör: "Dahil" },
  },
  abs: {
    title: "ABS Tekerlek Hız Sensörü",
    category: "elektrik-sensor",
    sku: "ELK",
    code: "479",
    base: 800,
    manu: ["Bosch", "ATE", "Febi Bilstein", "TRW"],
    quality: "A+ Eşdeğer",
    blurb: "ABS/ESP arıza lambasını gideren tekerlek hız sensörü.",
    desc: "Tekerlek devrini hassas okuyarak ABS ve ESP sistemlerinin doğru çalışmasını sağlar.",
    specs: { Konum: "Ön / Arka (Seçilebilir)", Kablo: "Soketli" },
  },
  radyator: {
    title: "Su Radyatörü (Alüminyum)",
    category: "sogutma-klima",
    sku: "SGT",
    code: "214",
    base: 4700,
    manu: ["Mahle", "Valeo", "Nissens", "Denso"],
    quality: "Orijinal OEM",
    blurb: "yüksek verimli alüminyum petekli motor soğutma radyatörü.",
    desc: "Sıcak iklimde ve yoğun trafikte maksimum ısı transferi sağlar. Hararet sorununu önler.",
    specs: { Malzeme: "Alüminyum Petek / PA66 Depo", Tip: "Su Radyatörü" },
  },
  termostat: {
    title: "Termostat Gövdeli Komple",
    category: "sogutma-klima",
    sku: "SGT",
    code: "110",
    base: 1400,
    manu: ["Mahle", "Valeo", "Wahler", "Gates"],
    quality: "Orijinal OEM",
    blurb: "gövde, conta ve sensör dahil komple termostat.",
    desc: "Motorun ideal çalışma sıcaklığını korur; geç ısınma ve hararet arızalarını giderir.",
    specs: { "Açma Sıcaklığı": "87 – 105 °C", İçerik: "Gövde + Conta" },
  },
  kondenser: {
    title: "Klima Radyatörü (Kondenser)",
    category: "sogutma-klima",
    sku: "SGT",
    code: "921",
    base: 4600,
    manu: ["Denso", "Valeo", "Nissens", "Mahle"],
    quality: "Orijinal OEM",
    blurb: "kurutucu filtreli yüksek soğutma verimli klima kondenseri.",
    desc: "Klima gazını etkin soğutur. Drayer (kurutucu) dahildir; R134a / R1234yf uyumludur.",
    specs: { Drayer: "Dahil", "Gaz Tipi": "R134a / R1234yf" },
  },
  kompresor: {
    title: "Klima Kompresörü",
    category: "sogutma-klima",
    sku: "SGT",
    code: "926",
    base: 8800,
    manu: ["Denso", "Valeo", "Sanden", "Mahle"],
    quality: "Orijinal OEM",
    blurb: "yağı dolu, sıfır kutulu klima kompresörü.",
    desc: "Soğuk hava veremeyen klima sistemleri için orijinal kalite kompresördür. Kasnak ve manyetik kavrama dahildir.",
    specs: { Durum: "Sıfır", "Yağ Dolumu": "Yapılmış", Kavrama: "Dahil" },
    warranty: 12,
  },
  genlesme: {
    title: "Radyatör Yedek (Genleşme) Su Deposu + Kapak",
    category: "sogutma-klima",
    sku: "SGT",
    code: "810",
    base: 1100,
    manu: ["Febi Bilstein", "Mahle", "Valeo", "Gates"],
    quality: "A+ Eşdeğer",
    blurb: "basınç ventilli kapağı dahil yedek su deposu.",
    desc: "Isıya ve basınca dayanıklı polimer gövde; çatlama ve sızıntı yapmaz. Kapak dahildir.",
    specs: { Kapak: "Dahil (1.4 Bar)", Malzeme: "Isıya Dayanıklı Polimer" },
  },
};

/* ------------------------------------------------------------------ */
/* Üretim planı: hangi parça hangi araç grubu için                      */
/* ------------------------------------------------------------------ */

const ALL10 = ["vag", "bmw", "mb", "ren", "fiat", "toy", "ford", "hyu", "hon", "peu"];

const PLAN: Array<[string, string[]]> = [
  ["onDisk", ALL10],
  ["arkaDisk", ["vag", "bmw", "ren", "toy", "ford", "hyu"]],
  ["onBalata", ALL10],
  ["arkaBalata", ["vag", "mb", "ren", "fiat", "toy", "peu"]],
  ["kaliper", ["vag", "bmw", "mb", "ren", "ford", "toy"]],
  ["triger", ["ren", "fiat", "toy", "ford", "hyu", "peu"]],
  ["debriyaj", ["vag", "ren", "fiat", "ford", "hyu", "peu"]],
  ["turbo", ["vag", "ren", "fiat", "ford", "hyu", "peu"]],
  ["vkayis", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["devirdaim", ["vag", "bmw", "ren", "fiat", "toy", "ford", "hyu", "peu"]],
  ["yagFiltre", ["vag", "ren", "fiat", "toy", "ford", "hyu", "hon", "peu"]],
  ["havaFiltre", ALL10],
  ["polen", ALL10],
  ["yakit", ["vag", "ren", "fiat", "ford", "hyu", "peu"]],
  ["bakim", ALL10],
  ["onAmor", ALL10],
  ["arkaAmor", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["salincak", ["vag", "bmw", "mb", "ren", "fiat", "toy", "ford", "hyu", "peu"]],
  ["rotBasi", ["vag", "ren", "fiat", "toy", "ford", "hyu", "hon", "peu"]],
  ["zRot", ["vag", "bmw", "mb", "ren", "fiat", "toy", "ford", "hyu"]],
  ["far", ["vag", "bmw", "ren", "fiat", "toy", "ford", "hyu", "hon", "peu"]],
  ["ayna", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["panjur", ["vag", "mb", "ren", "fiat", "toy", "ford"]],
  ["bobin", ["vag", "ren", "fiat", "toy", "ford", "hon", "peu"]],
  ["buji", ALL10],
  ["dinamo", ["vag", "fiat", "toy", "ford", "hyu", "peu"]],
  ["mars", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["oksijen", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["abs", ["vag", "bmw", "ren", "fiat", "toy", "ford"]],
  ["radyator", ["vag", "ren", "fiat", "toy", "ford", "hyu", "hon", "peu"]],
  ["termostat", ["vag", "bmw", "ren", "fiat", "ford", "hyu"]],
  ["kondenser", ["vag", "ren", "fiat", "toy", "ford", "hyu"]],
  ["kompresor", ["vag", "ren", "toy", "ford", "hyu", "hon"]],
  ["genlesme", ["vag", "bmw", "ren", "fiat", "ford", "peu"]],
];

const MORE: Record<string, string[]> = {
  onDisk: ["vol", "mazda", "suz", "por", "lr"],
  onBalata: ["vol", "mazda", "suz", "por", "lr"],
  yagFiltre: ["vol", "mazda", "suz", "por", "lr"],
  havaFiltre: ["vol", "mazda", "suz", "por", "lr"],
  polen: ["vol", "mazda", "suz", "por", "lr"],
  bakim: ["vol", "mazda", "suz", "por", "lr"],
  onAmor: ["vol", "mazda", "suz"],
  buji: ["mazda", "suz"],
  debriyaj: ["hon"],
  devirdaim: ["hon"],
  dinamo: ["hon"],
  mars: ["hon"],
  oksijen: ["hon"],
  abs: ["hon"],
  termostat: ["hon"],
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function letter(n: number): string {
  return String.fromCharCode(65 + (n % 26));
}

function buildExtraParts(): SeedPartInput[] {
  const out: SeedPartInput[] = [];
  const famOrder = Object.keys(FAMILIES);
  const appOrder = Object.keys(APPS);
  let counter = 0;

  for (const [famKey, baseKeys] of PLAN) {
    const fam = FAMILIES[famKey];
    if (!fam) continue;
    const appKeys = [...baseKeys, ...(MORE[famKey] ?? [])];

    appKeys.forEach((appKey, i) => {
      const app = APPS[appKey];
      if (!app) return;

      counter += 1;
      const h = hash(`${famKey}:${appKey}`);
      const side = fam.sides ? (i % 2 === 0 ? "Sol" : "Sağ") : undefined;

      const name = `${app.short} ${side ? `${side} ` : ""}${fam.title}`;
      const fn = String(famOrder.indexOf(famKey) + 1).padStart(2, "0");
      const an = String(appOrder.indexOf(appKey) + 1).padStart(2, "0");
      const sku = `UCL-${fam.sku}-${fn}${an}`;

      const factor = 0.94 + (h % 13) / 100;
      const market = Math.max(150, Math.ceil((fam.base * app.tier * factor) / 50) * 50);

      const o1 = `${app.oem}${fam.code}${100 + (h % 900)}${letter(h)}`;
      const o2 = `${app.oem}${fam.code}${100 + ((h >>> 5) % 900)}${letter(h >>> 3)}`;
      const o3 = `${app.oem}${fam.code}${100 + ((h >>> 9) % 900)}${letter(h >>> 7)}`;

      const stock = h % 11 === 0 ? 2 + (h % 3) : 6 + (h % 35);
      const manufacturer = fam.manu[(h >>> 3) % fam.manu.length];
      const engine = fam.engine ?? "Tüm Motorlar";

      out.push({
        sku,
        oem: o1,
        cross: `${o2}, ${o3}`,
        name,
        category: fam.category,
        manufacturer,
        quality: fam.quality,
        price: Math.round(market * (1 - DISCOUNT_RATE)),
        compareAt: market,
        stock,
        warranty: fam.warranty ?? 24,
        featured: counter % 11 === 0,
        bestSeller: Boolean(fam.best) && i % 2 === 0,
        shortDesc: `${app.short} için ${fam.blurb}`,
        description: `${app.label} araçlarla uyumludur. ${fam.desc} Sipariş öncesi şasi numaranızla ücretsiz uyum teyidi yapılır; 81 ile aynı gün kargo veya Maslak mağazamızdan elden teslim.`,
        specs: {
          ...fam.specs,
          ...(side ? { Taraf: side } : {}),
          "Uyumlu Grup": app.short,
          Garanti: `${fam.warranty ?? 24} Ay`,
        },
        fitments: app.fit.map(([brand, model, yearStart, yearEnd]) => ({
          brand,
          model,
          yearStart,
          yearEnd,
          engine,
        })),
      });
    });
  }

  return out;
}

export const EXTRA_PARTS: SeedPartInput[] = buildExtraParts();
