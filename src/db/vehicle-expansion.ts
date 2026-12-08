import { SEBRING_MODEL } from "./sebring-catalog";

/**
 * Üçel Oto — araç markası ve model genişletme verisi.
 *
 * Mevcut 24 marka / 60 modele ek olarak Türkiye'de ve dünyada bulunan
 * Amerikan, Japon, Çin, Kore, Avrupa, İngiliz, İtalyan ve Türk markalarını
 * ve yaygın modellerini katalog kapsamına alır.
 */

export interface ExtraBrandSeed {
  name: string;
  slug: string;
  country: string;
  originRegion: string;
  monogram: string;
  accentColor: string;
  isPopular: boolean;
  displayOrder: number;
}

export interface ExtraModelSeed {
  brand: string;
  name: string;
  slug: string;
  chassisCode: string;
  yearStart: number;
  yearEnd: number;
  engines: string[];
}

interface BrandDef {
  name: string;
  slug: string;
  country: string;
  region: string;
  color: string;
  popular?: boolean;
  tier: number;
  models: string[];
}

function slugify(text: string): string {
  const map: Record<string, string> = {
    ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", İ: "i",
    ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
  };
  return text
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function enginesFor(region: string): string[] {
  if (region === "Amerikan") {
    return ["1.5 Turbo", "2.0 EcoBoost", "2.5 Hybrid", "3.6 V6", "5.0 V8"];
  }
  if (region === "Çin") {
    return ["1.5 TGDI", "1.6 TGDI", "1.2 Turbo", "2.0 Dizel", "Elektrik / EV"];
  }
  if (region === "Japon") {
    return ["1.0", "1.2 Turbo", "1.5", "1.8 Hybrid", "2.0 Hybrid", "2.5 V6"];
  }
  if (region === "Kore") {
    return ["1.0 T-GDI", "1.6 T-GDI", "1.6 CRDi", "2.0 Dizel", "Hibrit"];
  }
  if (region === "İtalyan") {
    return ["1.4 T-Jet", "1.6 Multijet", "2.0 GME", "2.9 V6", "3.0 V6"];
  }
  return ["1.0 TSI", "1.5 TSI", "1.6 TDI", "2.0 TSI", "2.0 TDI", "Elektrik / EV"];
}

/**
 * Türkiye'de yaygın mevcut markalar + Amerikan, Japon, Çin ve diğer yeni
 * markalar. Aynı markaya ait modeller listesiyle birlikte.
 */
const NEW_BRANDS: BrandDef[] = [
  // Türk
  { name: "Togg", slug: "togg", country: "Türkiye", region: "Türk", color: "#0F766E", popular: true, tier: 1.25, models: ["T10X", "T10F"] },
  { name: "Tofaş", slug: "tofas", country: "Türkiye", region: "Türk", color: "#1D4ED8", tier: 0.7, models: ["Doğan", "Şahin", "Kartal", "Tempra", "Tipo", "Murat 131"] },

  // Amerikan
  { name: "Tesla", slug: "tesla", country: "ABD", region: "Amerikan", color: "#CC0000", popular: true, tier: 2.1, models: ["Model 3", "Model Y", "Model S", "Model X", "Cybertruck"] },
  { name: "Chevrolet", slug: "chevrolet", country: "ABD", region: "Amerikan", color: "#D4A017", tier: 1.0, models: ["Aveo", "Cruze", "Captiva", "Spark", "Malibu", "Camaro", "Corvette", "Trax"] },
  { name: "Jeep", slug: "jeep", country: "ABD", region: "Amerikan", color: "#3F6212", popular: true, tier: 1.7, models: ["Renegade", "Compass", "Cherokee", "Wrangler", "Grand Cherokee", "Avenger"] },
  { name: "Chrysler", slug: "chrysler", country: "ABD", region: "Amerikan", color: "#334155", tier: 1.5, models: ["300C", "Pacifica", "Voyager", "Sebring"] },
  { name: "Dodge", slug: "dodge", country: "ABD", region: "Amerikan", color: "#B91C1C", tier: 1.8, models: ["Charger", "Challenger", "Durango"] },
  { name: "Cadillac", slug: "cadillac", country: "ABD", region: "Amerikan", color: "#1E3A8A", tier: 2.3, models: ["ATS", "CTS", "XT4", "XT5", "Escalade"] },
  { name: "Lincoln", slug: "lincoln", country: "ABD", region: "Amerikan", color: "#111827", tier: 2.2, models: ["MKZ", "Corsair", "Nautilus", "Aviator"] },
  { name: "RAM", slug: "ram", country: "ABD", region: "Amerikan", color: "#991B1B", tier: 2.0, models: ["1500", "2500", "ProMaster"] },
  { name: "GMC", slug: "gmc", country: "ABD", region: "Amerikan", color: "#B91C1C", tier: 1.9, models: ["Sierra", "Yukon", "Acadia", "Terrain"] },
  { name: "Buick", slug: "buick", country: "ABD", region: "Amerikan", color: "#7C2D12", tier: 1.4, models: ["Encore", "Envision", "LaCrosse"] },
  { name: "Rivian", slug: "rivian", country: "ABD", region: "Amerikan", color: "#0E7490", tier: 2.4, models: ["R1T", "R1S"] },
  { name: "Lucid", slug: "lucid", country: "ABD", region: "Amerikan", color: "#475569", tier: 2.6, models: ["Air", "Gravity"] },

  // Japon
  { name: "Lexus", slug: "lexus", country: "Japonya", region: "Japon", color: "#111827", popular: true, tier: 2.3, models: ["IS", "ES", "NX", "RX", "UX", "LS", "LX"] },
  { name: "Infiniti", slug: "infiniti", country: "Japonya", region: "Japon", color: "#374151", tier: 1.8, models: ["Q30", "Q50", "QX30", "QX50", "QX70"] },
  { name: "Mitsubishi", slug: "mitsubishi", country: "Japonya", region: "Japon", color: "#B91C1C", popular: true, tier: 1.05, models: ["ASX", "Lancer", "Eclipse Cross", "Outlander", "L200", "Pajero", "Space Star"] },
  { name: "Subaru", slug: "subaru", country: "Japonya", region: "Japon", color: "#1D4ED8", tier: 1.3, models: ["Impreza", "XV", "Forester", "Outback", "Legacy", "WRX", "Levorg"] },
  { name: "Isuzu", slug: "isuzu", country: "Japonya", region: "Japon", color: "#B91C1C", tier: 1.2, models: ["D-Max", "MU-X"] },
  { name: "Daihatsu", slug: "daihatsu", country: "Japonya", region: "Japon", color: "#DC2626", tier: 0.8, models: ["Terios", "Sirion", "Copen", "Cuore"] },
  { name: "Acura", slug: "acura", country: "Japonya", region: "Japon", color: "#1F2937", tier: 2.0, models: ["MDX", "RDX", "TLX", "Integra"] },

  // Kore
  { name: "Genesis", slug: "genesis", country: "Güney Kore", region: "Kore", color: "#111827", tier: 2.2, models: ["G70", "G80", "G90", "GV70", "GV80"] },
  { name: "KGM (SsangYong)", slug: "kgm", country: "Güney Kore", region: "Kore", color: "#1F2937", tier: 1.1, models: ["Tivoli", "Korando", "Rexton", "Musso", "Torres", "Actyon"] },

  // Çin
  { name: "Chery", slug: "chery", country: "Çin", region: "Çin", color: "#991B1B", popular: true, tier: 0.9, models: ["Tiggo 4 Pro", "Tiggo 7 Pro", "Tiggo 8 Pro", "Arrizo 6", "Tiggo 2 Pro"] },
  { name: "Omoda", slug: "omoda", country: "Çin", region: "Çin", color: "#7C3AED", popular: true, tier: 1.0, models: ["Omoda 5", "Omoda C5"] },
  { name: "Jaecoo", slug: "jaecoo", country: "Çin", region: "Çin", color: "#0F766E", tier: 1.15, models: ["J7", "J8"] },
  { name: "BYD", slug: "byd", country: "Çin", region: "Çin", color: "#1D4ED8", popular: true, tier: 1.2, models: ["Atto 2", "Atto 3", "Dolphin", "Seal", "Han", "Tang", "Song Plus", "Seal U"] },
  { name: "MG", slug: "mg", country: "Çin", region: "Çin", color: "#B91C1C", popular: true, tier: 0.95, models: ["MG3", "ZS", "HS", "MG4", "MG5", "Marvel R", "ZS EV"] },
  { name: "Geely", slug: "geely", country: "Çin", region: "Çin", color: "#1D4ED8", tier: 0.9, models: ["Coolray", "Geometry C", "Monjaro", "Emgrand", "Atlas"] },
  { name: "Changan", slug: "changan", country: "Çin", region: "Çin", color: "#1E3A8A", tier: 0.9, models: ["CS35 Plus", "CS55 Plus", "CS75 Plus", "Uni-T", "Uni-K", "Eado"] },
  { name: "Haval", slug: "haval", country: "Çin", region: "Çin", color: "#DC2626", popular: true, tier: 1.05, models: ["H6", "Jolion", "H6 GT"] },
  { name: "Great Wall", slug: "great-wall", country: "Çin", region: "Çin", color: "#7F1D1D", tier: 0.95, models: ["Poer", "Wingle 7", "Hover H5"] },
  { name: "DFSK", slug: "dfsk", country: "Çin", region: "Çin", color: "#1E40AF", tier: 0.8, models: ["Glory 500", "Glory 580", "DFSK 500", "Fengon 5"] },
  { name: "Maxus", slug: "maxus", country: "Çin", region: "Çin", color: "#991B1B", tier: 1.1, models: ["D90", "T60", "Euniq 5", "Euniq 6", "G10", "Mifa 9"] },
  { name: "Skywell", slug: "skywell", country: "Çin", region: "Çin", color: "#0E7490", tier: 1.05, models: ["ET5", "HT-i", "BE11"] },
  { name: "Leapmotor", slug: "leapmotor", country: "Çin", region: "Çin", color: "#0F766E", tier: 1.1, models: ["C10", "C11", "T03"] },
  { name: "NIO", slug: "nio", country: "Çin", region: "Çin", color: "#111827", tier: 2.1, models: ["ET5", "ET7", "EL6", "EL7", "ES6", "ES8"] },
  { name: "XPeng", slug: "xpeng", country: "Çin", region: "Çin", color: "#1D4ED8", tier: 1.9, models: ["G3", "G6", "G9", "P7"] },
  { name: "Hongqi", slug: "hongqi", country: "Çin", region: "Çin", color: "#B91C1C", tier: 1.8, models: ["E-HS9", "HS3", "HS5", "EH7", "H5"] },
  { name: "Seres", slug: "seres", country: "Çin", region: "Çin", color: "#1D4ED8", tier: 1.0, models: ["Seres 3", "Seres 5", "Seres 7"] },
  { name: "Zeekr", slug: "zeekr", country: "Çin", region: "Çin", color: "#0F766E", tier: 1.9, models: ["001", "X", "009"] },
  { name: "Voyah", slug: "voyah", country: "Çin", region: "Çin", color: "#0E7490", tier: 1.8, models: ["Free", "Dream", "Passion"] },
  { name: "BAIC", slug: "baic", country: "Çin", region: "Çin", color: "#1D4ED8", tier: 0.85, models: ["X55", "X7", "D50", "Beijing 40"] },
  { name: "JAC", slug: "jac", country: "Çin", region: "Çin", color: "#B91C1C", tier: 0.8, models: ["JS2", "JS3", "JS4", "T6", "T8"] },
  { name: "Foton", slug: "foton", country: "Çin", region: "Çin", color: "#1E40AF", tier: 0.8, models: ["Tunland", "View", "Sauvana"] },
  { name: "Dongfeng", slug: "dongfeng", country: "Çin", region: "Çin", color: "#1E3A8A", tier: 0.8, models: ["Aeolus AX7", "580", "Forthing T5", "Shine"] },
  { name: "Bestune", slug: "bestune", country: "Çin", region: "Çin", color: "#DC2626", tier: 0.9, models: ["B70", "T77", "T99"] },
  { name: "Exeed", slug: "exeed", country: "Çin", region: "Çin", color: "#111827", tier: 1.25, models: ["TXL", "VX", "RX"] },
  { name: "Aiways", slug: "aiways", country: "Çin", region: "Çin", color: "#0E7490", tier: 1.3, models: ["U5", "U6"] },
  { name: "Lynk & Co", slug: "lynk-co", country: "Çin", region: "Çin", color: "#1D4ED8", tier: 1.3, models: ["01", "02", "03", "05", "09"] },
  { name: "KAIYI", slug: "kaiyi", country: "Çin", region: "Çin", color: "#B91C1C", tier: 0.75, models: ["E5", "X3", "X7"] },
  { name: "SWM", slug: "swm", country: "Çin", region: "Çin", color: "#0F766E", tier: 0.8, models: ["G01F", "G05", "G03F"] },

  // Avrupa / İngiliz / İtalyan
  { name: "Alfa Romeo", slug: "alfa-romeo", country: "İtalya", region: "İtalyan", color: "#991B1B", popular: true, tier: 1.7, models: ["Giulia", "Giulietta", "Stelvio", "Tonale", "MiTo", "147", "159"] },
  { name: "Lancia", slug: "lancia", country: "İtalya", region: "İtalyan", color: "#1E3A8A", tier: 0.95, models: ["Ypsilon", "Delta", "Musa"] },
  { name: "Maserati", slug: "maserati", country: "İtalya", region: "İtalyan", color: "#1E3A8A", tier: 3.0, models: ["Ghibli", "Levante", "Quattroporte", "Grecale"] },
  { name: "Ferrari", slug: "ferrari", country: "İtalya", region: "İtalyan", color: "#DC2626", tier: 4.0, models: ["Roma", "Portofino", "F8", "SF90", "296 GTB", "488"] },
  { name: "Lamborghini", slug: "lamborghini", country: "İtalya", region: "İtalyan", color: "#CA8A04", tier: 4.2, models: ["Urus", "Huracan", "Aventador", "Revuelto"] },
  { name: "Bentley", slug: "bentley", country: "İngiltere", region: "Avrupa", color: "#14532D", tier: 3.6, models: ["Continental GT", "Flying Spur", "Bentayga"] },
  { name: "Rolls-Royce", slug: "rolls-royce", country: "İngiltere", region: "Avrupa", color: "#111827", tier: 4.5, models: ["Ghost", "Phantom", "Cullinan", "Wraith"] },
  { name: "Jaguar", slug: "jaguar", country: "İngiltere", region: "Avrupa", color: "#14532D", popular: true, tier: 2.0, models: ["XE", "XF", "F-Pace", "E-Pace", "I-Pace", "F-Type"] },
  { name: "Aston Martin", slug: "aston-martin", country: "İngiltere", region: "Avrupa", color: "#14532D", tier: 4.0, models: ["Vantage", "DB11", "DBX", "DB12"] },
  { name: "McLaren", slug: "mclaren", country: "İngiltere", region: "Avrupa", color: "#EA580C", tier: 4.2, models: ["570S", "720S", "GT", "Artura"] },
  { name: "Lotus", slug: "lotus", country: "İngiltere", region: "Avrupa", color: "#CA8A04", tier: 2.8, models: ["Emira", "Eletre", "Evija"] },
  { name: "Mini", slug: "mini", country: "İngiltere", region: "Avrupa", color: "#111827", popular: true, tier: 1.3, models: ["Cooper", "Countryman", "Clubman", "Paceman", "Cooper SE"] },
  { name: "Smart", slug: "smart", country: "Almanya", region: "Alman", color: "#B91C1C", tier: 0.9, models: ["Fortwo", "Forfour", "#1", "#3"] },
  { name: "DS Automobiles", slug: "ds", country: "Fransa", region: "Fransız", color: "#111827", tier: 1.4, models: ["DS3", "DS4", "DS7", "DS9"] },
  { name: "Alpine", slug: "alpine", country: "Fransa", region: "Fransız", color: "#1D4ED8", tier: 2.3, models: ["A110", "A290", "A390"] },
  { name: "Saab", slug: "saab", country: "İsveç", region: "Avrupa", color: "#0F172A", tier: 1.0, models: ["9-3", "9-5", "9-3X", "9-4X"] },
  { name: "Lada", slug: "lada", country: "Rusya", region: "Avrupa", color: "#111827", tier: 0.65, models: ["Niva", "Vesta", "Granta", "Largus"] },
  { name: "Abarth", slug: "abarth", country: "İtalya", region: "İtalyan", color: "#B91C1C", tier: 1.2, models: ["500", "595", "695", "124 Spider"] },
  { name: "Iveco", slug: "iveco", country: "İtalya", region: "İtalyan", color: "#1D4ED8", tier: 1.4, models: ["Daily", "Ducato", "Eurocargo"] },

  // Diğer Asya
  { name: "VinFast", slug: "vinfast", country: "Vietnam", region: "Avrupa", color: "#1D4ED8", tier: 1.3, models: ["VF 6", "VF 7", "VF 8", "VF 9"] },
  { name: "Proton", slug: "proton", country: "Malezya", region: "Avrupa", color: "#1D4ED8", tier: 0.75, models: ["Persona", "Saga", "X50", "X70"] },
  { name: "Tata", slug: "tata", country: "Hindistan", region: "Avrupa", color: "#1D4ED8", tier: 0.8, models: ["Nexon", "Harrier", "Safari", "Tiago", "Punch"] },
  { name: "Mahindra", slug: "mahindra", country: "Hindistan", region: "Avrupa", color: "#B91C1C", tier: 0.85, models: ["XUV300", "XUV700", "Scorpio", "Thar", "Bolero"] },
];

// Mevcut markalar için ek modeller (seed'deki 60 modelin üzerine biner).
const EXTRA_MODELS_FOR_EXISTING: Record<string, string[]> = {
  bmw: ["7 Serisi (G70)", "X1", "X3", "X5", "X6", "M2", "M4", "i4", "iX3"],
  "mercedes-benz": ["CLA (C118)", "GLA", "GLB", "GLC", "GLE", "S Serisi (W223)", "EQA", "EQC", "Vito / V Serisi"],
  volkswagen: ["T-Roc", "T-Cross", "Taigo", "Touareg", "Arteon", "Caddy", "Transporter (T6.1)", "ID.3", "ID.4", "ID.7"],
  audi: ["A1", "A5", "Q2", "Q3", "Q5", "Q7", "Q8", "e-tron", "TT", "RS3"],
  renault: ["Taliant", "Captur", "Kadjar", "Koleos", "Symbol", "Fluence", "Scenic", "Kangoo", "Arkana"],
  fiat: ["500", "500X", "500L", "Panda", "Punto", "Linea", "Fiorino", "Tipo", "600e"],
  toyota: ["RAV4", "Corolla Cross", "Camry", "Prius", "Hilux", "Proace City", "bZ4X", "Auris", "Avensis"],
  ford: ["Puma", "Fiesta", "Mondeo", "S-Max", "Ranger", "Transit", "Mustang", "Explorer"],
  hyundai: ["Bayon", "Kona", "Santa Fe", "Ioniq 5", "Ioniq 6", "Staria", "Getz", "Accent Blue"],
  honda: ["Jazz", "HR-V", "ZR-V", "Accord", "City"],
  peugeot: ["208", "301", "408", "508", "5008", "Rifter", "Partner", "Expert"],
  opel: ["Crossland", "Insignia", "Combo", "Vivaro", "Zafira", "Meriva"],
  skoda: ["Fabia", "Kamiq", "Karoq", "Kodiaq", "Scala", "Enyaq", "Yeti"],
  volvo: ["S60", "S90", "V60", "V40", "XC90", "EX30", "EX40"],
  porsche: ["911", "Taycan", "Panamera", "718 Cayman", "718 Boxster"],
  nissan: ["Micra", "Note", "X-Trail", "Ariya", "Pulsar", "Navara", "Leaf"],
  kia: ["Ceed", "Proceed", "XCeed", "Sorento", "Niro", "EV6", "Rio", "Picanto", "Carnival"],
  citroen: ["C3", "C3 Aircross", "C5 X", "Berlingo", "C-Elysee", "C1"],
  dacia: ["Jogger", "Spring", "Logan", "Lodgy", "Dokker"],
  seat: ["Ibiza", "Arona", "Ateca", "Tarraco", "Alhambra"],
  "land-rover": ["Discovery", "Discovery Sport", "Range Rover Sport", "Range Rover Velar", "Defender", "Freelander 2"],
  mazda: ["Mazda2", "Mazda3", "Mazda6", "CX-3", "CX-30", "CX-60", "MX-30", "MX-5"],
  suzuki: ["Swift", "SX4", "SX4 S-Cross", "Jimny", "Ignis", "Baleno", "Across"],
  cupra: ["Born", "Leon", "Ateca", "Tavascan"],
};

// Markalar için fiyat seviyesi (mevcut 24 marka + yeniler)
const EXISTING_TIERS: Record<string, number> = {
  bmw: 2.1,
  "mercedes-benz": 2.3,
  volkswagen: 1.25,
  audi: 2.0,
  renault: 0.95,
  fiat: 0.75,
  toyota: 1.05,
  ford: 1.0,
  hyundai: 0.95,
  honda: 1.1,
  peugeot: 0.95,
  opel: 0.9,
  skoda: 1.15,
  volvo: 1.9,
  porsche: 3.2,
  nissan: 1.0,
  kia: 0.95,
  citroen: 0.9,
  dacia: 0.75,
  seat: 1.05,
  "land-rover": 2.6,
  mazda: 1.1,
  suzuki: 0.9,
  cupra: 1.3,
};

const EXISTING_REGION_MAP: Record<
  string,
  { name: string; country: string; region: string; color: string; popular?: boolean }
> = {
  bmw: { name: "BMW", country: "Almanya", region: "Alman", color: "#0066B1", popular: true },
  "mercedes-benz": { name: "Mercedes-Benz", country: "Almanya", region: "Alman", color: "#111827", popular: true },
  volkswagen: { name: "Volkswagen", country: "Almanya", region: "Alman", color: "#001E50", popular: true },
  audi: { name: "Audi", country: "Almanya", region: "Alman", color: "#BB0A30", popular: true },
  renault: { name: "Renault", country: "Fransa", region: "Fransız", color: "#D97706", popular: true },
  fiat: { name: "Fiat", country: "İtalya", region: "İtalyan", color: "#991B1B", popular: true },
  toyota: { name: "Toyota", country: "Japonya", region: "Japon", color: "#DC2626", popular: true },
  ford: { name: "Ford", country: "ABD", region: "Amerikan", color: "#1D4ED8", popular: true },
  hyundai: { name: "Hyundai", country: "Güney Kore", region: "Kore", color: "#002C5F", popular: true },
  honda: { name: "Honda", country: "Japonya", region: "Japon", color: "#CC0000", popular: true },
  peugeot: { name: "Peugeot", country: "Fransa", region: "Fransız", color: "#1E293B", popular: true },
  opel: { name: "Opel", country: "Almanya", region: "Alman", color: "#CA8A04", popular: true },
  skoda: { name: "Skoda", country: "Çekya", region: "Avrupa", color: "#047857", popular: true },
  volvo: { name: "Volvo", country: "İsveç", region: "Avrupa", color: "#1E3A8A" },
  porsche: { name: "Porsche", country: "Almanya", region: "Alman", color: "#991B1B", popular: true },
  nissan: { name: "Nissan", country: "Japonya", region: "Japon", color: "#B91C1C", popular: true },
  kia: { name: "Kia", country: "Güney Kore", region: "Kore", color: "#0F172A", popular: true },
  citroen: { name: "Citroën", country: "Fransa", region: "Fransız", color: "#B91C1C" },
  dacia: { name: "Dacia", country: "Romanya", region: "Avrupa", color: "#334155", popular: true },
  seat: { name: "Seat", country: "İspanya", region: "Avrupa", color: "#DC2626" },
  "land-rover": { name: "Land Rover", country: "İngiltere", region: "Avrupa", color: "#065F46", popular: true },
  mazda: { name: "Mazda", country: "Japonya", region: "Japon", color: "#7F1D1D" },
  suzuki: { name: "Suzuki", country: "Japonya", region: "Japon", color: "#1E40AF" },
  cupra: { name: "Cupra", country: "İspanya", region: "Avrupa", color: "#9A3412" },
};

export const EXPANSION_BRANDS: ExtraBrandSeed[] = NEW_BRANDS.map((b, idx) => ({
  name: b.name,
  slug: b.slug,
  country: b.country,
  originRegion: b.region,
  monogram: b.name
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 3)
    .toUpperCase(),
  accentColor: b.color,
  isPopular: Boolean(b.popular),
  displayOrder: 30 + idx,
}));

export const EXPANSION_MODELS: ExtraModelSeed[] = [];

for (const [slug, names] of Object.entries(EXTRA_MODELS_FOR_EXISTING)) {
  for (const name of names) {
    EXPANSION_MODELS.push({
      brand: slug,
      name,
      slug: slugify(name),
      chassisCode: name.replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase(),
      yearStart: 2010,
      yearEnd: 2026,
      engines: enginesFor(EXISTING_REGION_MAP[slug]?.region ?? "Avrupa"),
    });
  }
}

for (const b of NEW_BRANDS) {
  for (const modelName of b.models) {
    if (b.slug === SEBRING_MODEL.brand && modelName === SEBRING_MODEL.name) {
      EXPANSION_MODELS.push(SEBRING_MODEL);
      continue;
    }
    EXPANSION_MODELS.push({
      brand: b.slug,
      name: modelName,
      slug: slugify(modelName),
      chassisCode: modelName.replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase(),
      yearStart: b.slug === "tofas" ? 1990 : 2015,
      yearEnd: b.slug === "tofas" ? 2010 : 2026,
      engines: enginesFor(b.region),
    });
  }
}

export interface GenerationBrand {
  name: string;
  slug: string;
  tier: number;
}

/** Kitle katalog üretimi için tüm markalar (mevcut + genişletme). */
export const ALL_GENERATION_BRANDS: GenerationBrand[] = [
  ...Object.entries(EXISTING_REGION_MAP).map(([slug, b]) => ({
    name: b.name,
    slug,
    tier: EXISTING_TIERS[slug] ?? 1.1,
  })),
  ...NEW_BRANDS.map((b) => ({ name: b.name, slug: b.slug, tier: b.tier })),
];
