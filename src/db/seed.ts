import { installSebringCatalog } from "./seed-sebring";
import { db } from "./index";
import {
  categories,
  inquiries,
  orderItems,
  orders,
  partFitments,
  parts,
  vehicleBrands,
  vehicleModels,
} from "./schema";
import { eq, inArray, sql } from "drizzle-orm";
import { normalizeOem, slugifyTr } from "../lib/utils";
import {
  EXTRA_PARTS,
  marketPriceOf,
  ourPriceOf,
  resolveImage,
  type SeedPartInput,
} from "./catalog-products";
import { EXPANSION_BRANDS, EXPANSION_MODELS } from "./vehicle-expansion";
import { MASS_PARTS } from "./mass-catalog";
import { ensureSearchInfrastructure } from "./search-index";

const BRAND_SEED = [
  { name: "BMW", slug: "bmw", country: "Almanya", originRegion: "Alman", monogram: "BMW", accentColor: "#0066B1", isPopular: true, displayOrder: 1 },
  { name: "Mercedes-Benz", slug: "mercedes-benz", country: "Almanya", originRegion: "Alman", monogram: "MB", accentColor: "#111827", isPopular: true, displayOrder: 2 },
  { name: "Volkswagen", slug: "volkswagen", country: "Almanya", originRegion: "Alman", monogram: "VW", accentColor: "#001E50", isPopular: true, displayOrder: 3 },
  { name: "Audi", slug: "audi", country: "Almanya", originRegion: "Alman", monogram: "AUD", accentColor: "#BB0A30", isPopular: true, displayOrder: 4 },
  { name: "Renault", slug: "renault", country: "Fransa", originRegion: "Fransız", monogram: "REN", accentColor: "#D97706", isPopular: true, displayOrder: 5 },
  { name: "Fiat", slug: "fiat", country: "İtalya", originRegion: "İtalyan", monogram: "FIA", accentColor: "#991B1B", isPopular: true, displayOrder: 6 },
  { name: "Toyota", slug: "toyota", country: "Japonya", originRegion: "Japon", monogram: "TOY", accentColor: "#DC2626", isPopular: true, displayOrder: 7 },
  { name: "Ford", slug: "ford", country: "ABD", originRegion: "Amerikan", monogram: "FRD", accentColor: "#1D4ED8", isPopular: true, displayOrder: 8 },
  { name: "Hyundai", slug: "hyundai", country: "Güney Kore", originRegion: "Kore", monogram: "HYU", accentColor: "#002C5F", isPopular: true, displayOrder: 9 },
  { name: "Honda", slug: "honda", country: "Japonya", originRegion: "Japon", monogram: "HND", accentColor: "#CC0000", isPopular: true, displayOrder: 10 },
  { name: "Peugeot", slug: "peugeot", country: "Fransa", originRegion: "Fransız", monogram: "PEU", accentColor: "#1E293B", isPopular: true, displayOrder: 11 },
  { name: "Opel", slug: "opel", country: "Almanya", originRegion: "Alman", monogram: "OPL", accentColor: "#CA8A04", isPopular: true, displayOrder: 12 },
  { name: "Skoda", slug: "skoda", country: "Çekya", originRegion: "Avrupa", monogram: "SKD", accentColor: "#047857", isPopular: false, displayOrder: 13 },
  { name: "Volvo", slug: "volvo", country: "İsveç", originRegion: "Avrupa", monogram: "VLV", accentColor: "#1E3A8A", isPopular: false, displayOrder: 14 },
  { name: "Porsche", slug: "porsche", country: "Almanya", originRegion: "Alman", monogram: "POR", accentColor: "#991B1B", isPopular: false, displayOrder: 15 },
  { name: "Nissan", slug: "nissan", country: "Japonya", originRegion: "Japon", monogram: "NSN", accentColor: "#B91C1C", isPopular: false, displayOrder: 16 },
  { name: "Kia", slug: "kia", country: "Güney Kore", originRegion: "Kore", monogram: "KIA", accentColor: "#0F172A", isPopular: false, displayOrder: 17 },
  { name: "Citroën", slug: "citroen", country: "Fransa", originRegion: "Fransız", monogram: "CTR", accentColor: "#B91C1C", isPopular: false, displayOrder: 18 },
  { name: "Dacia", slug: "dacia", country: "Romanya", originRegion: "Avrupa", monogram: "DAC", accentColor: "#334155", isPopular: false, displayOrder: 19 },
  { name: "Seat", slug: "seat", country: "İspanya", originRegion: "Avrupa", monogram: "SEA", accentColor: "#DC2626", isPopular: false, displayOrder: 20 },
  { name: "Land Rover", slug: "land-rover", country: "İngiltere", originRegion: "Avrupa", monogram: "LRV", accentColor: "#065F46", isPopular: false, displayOrder: 21 },
  { name: "Mazda", slug: "mazda", country: "Japonya", originRegion: "Japon", monogram: "MZD", accentColor: "#7F1D1D", isPopular: false, displayOrder: 22 },
  { name: "Suzuki", slug: "suzuki", country: "Japonya", originRegion: "Japon", monogram: "SZK", accentColor: "#1E40AF", isPopular: false, displayOrder: 23 },
  { name: "Cupra", slug: "cupra", country: "İspanya", originRegion: "Avrupa", monogram: "CPR", accentColor: "#9A3412", isPopular: false, displayOrder: 24 },
];

const MODEL_SEED: Array<{
  brand: string;
  name: string;
  slug: string;
  chassisCode: string;
  yearStart: number;
  yearEnd: number;
  engines: string[];
}> = [
  // BMW
  { brand: "bmw", name: "3 Serisi (F30)", slug: "3-serisi-f30", chassisCode: "F30", yearStart: 2012, yearEnd: 2019, engines: ["316i 1.6", "318i 1.5", "320i ED", "320d 2.0"] },
  { brand: "bmw", name: "3 Serisi (G20)", slug: "3-serisi-g20", chassisCode: "G20", yearStart: 2019, yearEnd: 2026, engines: ["320i 1.6", "320i 2.0", "320d xDrive"] },
  { brand: "bmw", name: "5 Serisi (F10)", slug: "5-serisi-f10", chassisCode: "F10", yearStart: 2010, yearEnd: 2017, engines: ["520i 1.6", "520d 2.0", "525d xDrive"] },
  { brand: "bmw", name: "5 Serisi (G30)", slug: "5-serisi-g30", chassisCode: "G30", yearStart: 2017, yearEnd: 2024, engines: ["520i 1.6", "520d 2.0", "530i xDrive"] },
  { brand: "bmw", name: "1 Serisi (F20 / F40)", slug: "1-serisi", chassisCode: "F20/F40", yearStart: 2012, yearEnd: 2025, engines: ["116i", "116d", "118i"] },
  // Mercedes-Benz
  { brand: "mercedes-benz", name: "C Serisi (W205)", slug: "c-serisi-w205", chassisCode: "W205", yearStart: 2014, yearEnd: 2021, engines: ["C180 1.6", "C200d 1.6", "C200 4MATIC"] },
  { brand: "mercedes-benz", name: "C Serisi (W206)", slug: "c-serisi-w206", chassisCode: "W206", yearStart: 2021, yearEnd: 2026, engines: ["C200 4MATIC 1.5", "C220d"] },
  { brand: "mercedes-benz", name: "E Serisi (W213)", slug: "e-serisi-w213", chassisCode: "W213", yearStart: 2016, yearEnd: 2024, engines: ["E180 1.6", "E200d 1.6", "E220d 2.0"] },
  { brand: "mercedes-benz", name: "A Serisi (W177)", slug: "a-serisi-w177", chassisCode: "W177", yearStart: 2018, yearEnd: 2026, engines: ["A180", "A180d", "A200"] },
  // Volkswagen
  { brand: "volkswagen", name: "Golf 7", slug: "golf-7", chassisCode: "5G1", yearStart: 2012, yearEnd: 2020, engines: ["1.0 TSI", "1.2 TSI", "1.4 TSI", "1.5 TSI", "1.6 TDI"] },
  { brand: "volkswagen", name: "Golf 8", slug: "golf-8", chassisCode: "CD1", yearStart: 2020, yearEnd: 2026, engines: ["1.0 eTSI", "1.5 eTSI", "2.0 TDI"] },
  { brand: "volkswagen", name: "Passat B8", slug: "passat-b8", chassisCode: "3G2", yearStart: 2015, yearEnd: 2024, engines: ["1.4 TSI", "1.5 TSI", "1.6 TDI", "2.0 TDI"] },
  { brand: "volkswagen", name: "Polo (AW)", slug: "polo-aw", chassisCode: "AW1", yearStart: 2017, yearEnd: 2026, engines: ["1.0 MPI", "1.0 TSI", "1.6 TDI"] },
  { brand: "volkswagen", name: "Tiguan", slug: "tiguan", chassisCode: "AD1", yearStart: 2016, yearEnd: 2026, engines: ["1.4 TSI", "1.5 TSI", "2.0 TDI"] },
  // Audi
  { brand: "audi", name: "A3 (8V / 8Y)", slug: "a3", chassisCode: "8V/8Y", yearStart: 2013, yearEnd: 2026, engines: ["1.0 TFSI", "1.4 TFSI", "1.5 TFSI", "1.6 TDI"] },
  { brand: "audi", name: "A4 (B9)", slug: "a4-b9", chassisCode: "B9", yearStart: 2016, yearEnd: 2025, engines: ["1.4 TFSI", "2.0 TFSI", "2.0 TDI"] },
  { brand: "audi", name: "A6 (C8)", slug: "a6-c8", chassisCode: "C8", yearStart: 2018, yearEnd: 2026, engines: ["40 TDI 2.0", "45 TFSI"] },
  // Renault
  { brand: "renault", name: "Megane 4", slug: "megane-4", chassisCode: "BFB/LVB", yearStart: 2016, yearEnd: 2026, engines: ["1.3 TCe", "1.5 dCi", "1.5 Blue dCi", "1.6 SCe"] },
  { brand: "renault", name: "Clio 5", slug: "clio-5", chassisCode: "BJA", yearStart: 2019, yearEnd: 2026, engines: ["1.0 SCe", "1.0 TCe", "1.3 TCe", "1.5 Blue dCi"] },
  { brand: "renault", name: "Austral", slug: "austral", chassisCode: "RHN", yearStart: 2022, yearEnd: 2026, engines: ["1.3 TCe Mild Hybrid", "1.2 E-Tech"] },
  // Fiat
  { brand: "fiat", name: "Egea Sedan / HB", slug: "egea", chassisCode: "356", yearStart: 2015, yearEnd: 2026, engines: ["1.4 Fire", "1.3 Multijet", "1.6 Multijet"] },
  { brand: "fiat", name: "Egea Cross", slug: "egea-cross", chassisCode: "356X", yearStart: 2021, yearEnd: 2026, engines: ["1.0 Firefly", "1.4 Fire", "1.6 Multijet", "1.5 Hibrit"] },
  { brand: "fiat", name: "Doblo Cargo / Combi", slug: "doblo", chassisCode: "263", yearStart: 2011, yearEnd: 2025, engines: ["1.3 Multijet", "1.6 Multijet"] },
  // Toyota
  { brand: "toyota", name: "Corolla", slug: "corolla", chassisCode: "E170/E210", yearStart: 2014, yearEnd: 2026, engines: ["1.5 Vision", "1.6 VVT-i", "1.8 Hybrid", "1.4 D-4D"] },
  { brand: "toyota", name: "C-HR", slug: "c-hr", chassisCode: "AX10/AX20", yearStart: 2017, yearEnd: 2026, engines: ["1.2 Turbo", "1.8 Hybrid"] },
  { brand: "toyota", name: "Yaris / Yaris Cross", slug: "yaris", chassisCode: "XP210", yearStart: 2019, yearEnd: 2026, engines: ["1.0 VVT-i", "1.5 Hybrid"] },
  // Ford
  { brand: "ford", name: "Focus (Mk3 / Mk4)", slug: "focus", chassisCode: "DYB/HN", yearStart: 2012, yearEnd: 2025, engines: ["1.0 EcoBoost", "1.5 EcoBlue", "1.5 TDCi", "1.6 Ti-VCT"] },
  { brand: "ford", name: "Kuga", slug: "kuga", chassisCode: "CX482", yearStart: 2017, yearEnd: 2026, engines: ["1.5 EcoBoost", "1.5 EcoBlue"] },
  { brand: "ford", name: "Transit Custom / Courier", slug: "transit-courier", chassisCode: "V362", yearStart: 2014, yearEnd: 2026, engines: ["1.5 TDCi", "2.0 EcoBlue"] },
  // Hyundai
  { brand: "hyundai", name: "Tucson", slug: "tucson", chassisCode: "TL/NX4", yearStart: 2015, yearEnd: 2026, engines: ["1.6 T-GDI", "1.6 CRDi", "1.6 Hibrit"] },
  { brand: "hyundai", name: "i20", slug: "i20", chassisCode: "GB/BC3", yearStart: 2015, yearEnd: 2026, engines: ["1.0 T-GDI", "1.2 MPI", "1.4 MPI"] },
  { brand: "hyundai", name: "Elantra", slug: "elantra", chassisCode: "AD/CN7", yearStart: 2016, yearEnd: 2025, engines: ["1.6 MPI", "1.6 CRDi"] },
  // Honda
  { brand: "honda", name: "Civic (FC5 / FE)", slug: "civic", chassisCode: "FC5/FE", yearStart: 2016, yearEnd: 2026, engines: ["1.6 i-VTEC", "1.5 VTEC Turbo", "1.6 i-DTEC"] },
  { brand: "honda", name: "CR-V", slug: "cr-v", chassisCode: "RW/RS", yearStart: 2017, yearEnd: 2026, engines: ["1.5 VTEC Turbo", "2.0 e:HEV"] },
  // Peugeot
  { brand: "peugeot", name: "3008", slug: "3008", chassisCode: "P84", yearStart: 2016, yearEnd: 2025, engines: ["1.2 PureTech", "1.5 BlueHDi", "1.6 PureTech"] },
  { brand: "peugeot", name: "2008", slug: "2008", chassisCode: "P24", yearStart: 2019, yearEnd: 2026, engines: ["1.2 PureTech", "1.5 BlueHDi"] },
  { brand: "peugeot", name: "308", slug: "308", chassisCode: "T9/P5", yearStart: 2014, yearEnd: 2026, engines: ["1.2 PureTech", "1.5 BlueHDi", "1.6 BlueHDi"] },
  // Opel
  { brand: "opel", name: "Astra (K / L)", slug: "astra", chassisCode: "K/L", yearStart: 2016, yearEnd: 2026, engines: ["1.2 Turbo", "1.4 Turbo", "1.5 Dizel", "1.6 CDTI"] },
  { brand: "opel", name: "Corsa F", slug: "corsa-f", chassisCode: "P2JO", yearStart: 2019, yearEnd: 2026, engines: ["1.2", "1.2 Turbo", "1.5 Dizel"] },
  { brand: "opel", name: "Mokka / Grandland", slug: "mokka", chassisCode: "P2QO", yearStart: 2018, yearEnd: 2026, engines: ["1.2 Turbo", "1.5 Dizel"] },
  // Skoda
  { brand: "skoda", name: "Octavia", slug: "octavia", chassisCode: "5E/NX", yearStart: 2013, yearEnd: 2026, engines: ["1.0 e-TEC", "1.5 TSI", "1.6 TDI", "2.0 TDI"] },
  { brand: "skoda", name: "Superb", slug: "superb", chassisCode: "3V", yearStart: 2015, yearEnd: 2026, engines: ["1.5 TSI", "1.6 TDI", "2.0 TDI"] },
  // Volvo
  { brand: "volvo", name: "XC60", slug: "xc60", chassisCode: "SPA", yearStart: 2017, yearEnd: 2026, engines: ["D4 2.0", "B4 AWD", "T8 Recharge"] },
  { brand: "volvo", name: "XC40", slug: "xc40", chassisCode: "CMA", yearStart: 2018, yearEnd: 2026, engines: ["T3 1.5", "B4 2.0", "D3 2.0"] },
  // Porsche
  { brand: "porsche", name: "Macan", slug: "macan", chassisCode: "95B", yearStart: 2014, yearEnd: 2025, engines: ["2.0 TFSI", "3.0 S"] },
  { brand: "porsche", name: "Cayenne", slug: "cayenne", chassisCode: "9YA", yearStart: 2018, yearEnd: 2026, engines: ["3.0 V6", "E-Hybrid"] },
  // Nissan
  { brand: "nissan", name: "Qashqai", slug: "qashqai", chassisCode: "J11/J12", yearStart: 2014, yearEnd: 2026, engines: ["1.3 DIG-T", "1.5 dCi", "1.6 dCi", "e-POWER"] },
  { brand: "nissan", name: "Juke", slug: "juke", chassisCode: "F16", yearStart: 2019, yearEnd: 2026, engines: ["1.0 DIG-T"] },
  // Kia
  { brand: "kia", name: "Sportage", slug: "sportage", chassisCode: "QL/NQ5", yearStart: 2016, yearEnd: 2026, engines: ["1.6 T-GDI", "1.6 CRDi", "1.6 Hibrit"] },
  { brand: "kia", name: "Stonic", slug: "stonic", chassisCode: "YB", yearStart: 2018, yearEnd: 2026, engines: ["1.0 T-GDI", "1.4 MPI"] },
  // Citroën
  { brand: "citroen", name: "C5 Aircross", slug: "c5-aircross", chassisCode: "A88", yearStart: 2019, yearEnd: 2026, engines: ["1.5 BlueHDi", "1.6 PureTech"] },
  { brand: "citroen", name: "C4 / C4 X", slug: "c4", chassisCode: "C41", yearStart: 2020, yearEnd: 2026, engines: ["1.2 PureTech", "1.5 BlueHDi"] },
  // Dacia
  { brand: "dacia", name: "Duster", slug: "duster", chassisCode: "HM/P1310", yearStart: 2014, yearEnd: 2026, engines: ["1.0 ECO-G", "1.3 TCe", "1.5 dCi"] },
  { brand: "dacia", name: "Sandero Stepway", slug: "sandero-stepway", chassisCode: "DJF", yearStart: 2020, yearEnd: 2026, engines: ["1.0 TCe", "1.0 ECO-G"] },
  // Seat
  { brand: "seat", name: "Leon", slug: "leon", chassisCode: "5F/KL", yearStart: 2013, yearEnd: 2025, engines: ["1.0 TSI", "1.4 TSI", "1.5 TSI", "1.6 TDI"] },
  { brand: "seat", name: "Ateca", slug: "ateca", chassisCode: "KH7", yearStart: 2016, yearEnd: 2025, engines: ["1.5 TSI", "1.6 TDI"] },
  // Land Rover
  { brand: "land-rover", name: "Range Rover Evoque", slug: "evoque", chassisCode: "L551", yearStart: 2016, yearEnd: 2026, engines: ["2.0 D180", "1.5 P300e"] },
  // Mazda
  { brand: "mazda", name: "CX-5", slug: "cx-5", chassisCode: "KF", yearStart: 2017, yearEnd: 2025, engines: ["2.0 Skyactiv-G", "2.2 Skyactiv-D"] },
  // Suzuki
  { brand: "suzuki", name: "Vitara", slug: "vitara", chassisCode: "LY", yearStart: 2015, yearEnd: 2026, engines: ["1.4 Boosterjet", "1.6 VVT"] },
  // Cupra
  { brand: "cupra", name: "Formentor", slug: "formentor", chassisCode: "KM7", yearStart: 2020, yearEnd: 2026, engines: ["1.5 TSI", "2.0 TSI VZ"] },
];

const ALL_BRANDS = [...BRAND_SEED, ...EXPANSION_BRANDS];
const ALL_MODELS = [...MODEL_SEED, ...EXPANSION_MODELS];

const CATEGORY_SEED = [
  {
    name: "Fren Sistemi",
    shortName: "Fren",
    slug: "fren-sistemi",
    description: "Ön/arka fren diskleri, seramik balatalar, kaliperler, fren aşınma sensörleri ve hidrolik parçalar.",
    imageUrl: "/images/products/fren-set.jpg",
    iconName: "Disc3",
    displayOrder: 1,
  },
  {
    name: "Motor & Turbo",
    shortName: "Motor",
    slug: "motor-turbo",
    description: "Turboşarj, triger setleri, zincir kitleri, piston-segman, volan, baskı balata ve motor kulakları.",
    imageUrl: "/images/products/motor-set.jpg",
    iconName: "Cog",
    displayOrder: 2,
  },
  {
    name: "Filtre & Bakım",
    shortName: "Filtre",
    slug: "filtre-bakim",
    description: "Yağ, hava, karbonlu polen ve yakıt filtreleri ile araca özel eksiksiz periyodik bakım setleri.",
    imageUrl: "/images/products/filtre-set.jpg",
    iconName: "Filter",
    displayOrder: 3,
  },
  {
    name: "Süspansiyon & Ön Takım",
    shortName: "Süspansiyon",
    slug: "suspansiyon-on-takim",
    description: "Gazlı amortisörler, salıncaklar, rot başları, Z-rot, helezon yaylar ve tekerlek porya bilyaları.",
    imageUrl: "/images/products/suspansiyon-set.jpg",
    iconName: "Gauge",
    displayOrder: 4,
  },
  {
    name: "Aydınlatma & Far",
    shortName: "Aydınlatma",
    slug: "aydinlatma-far",
    description: "Matrix LED ve Xenon ön farlar, stop lambaları, gündüz LED modülleri, sis farları ve balastlar.",
    imageUrl: "/images/products/far.jpg",
    iconName: "Sun",
    displayOrder: 5,
  },
  {
    name: "Kaporta & Dış Aksam",
    shortName: "Kaporta",
    slug: "kaporta-dis-aksam",
    description: "Ön panjur, tampon, yan ayna, çamurluk, kaput, motor alt muhafaza ve dış trim parçaları.",
    imageUrl: "/images/products/kaporta-set.jpg",
    iconName: "Shield",
    displayOrder: 6,
  },
  {
    name: "Elektrik & Sensör",
    shortName: "Elektrik",
    slug: "elektrik-sensor",
    description: "Şarj dinamosu, marş motoru, ateşleme bobini, buji, ABS, oksijen, EGR ve hava akış sensörleri.",
    imageUrl: "/images/products/elektrik-set.jpg",
    iconName: "Zap",
    displayOrder: 7,
  },
  {
    name: "Soğutma & Klima",
    shortName: "Soğutma",
    slug: "sogutma-klima",
    description: "Su radyatörü, devirdaim pompası, termostat, intercooler, klima kompresörü ve genleşme kabı.",
    imageUrl: "/images/products/sogutma-set.jpg",
    iconName: "Thermometer",
    displayOrder: 8,
  },
  {
    name: "Motor İçi & Takım",
    shortName: "Motor İçi",
    slug: "motor-ici",
    description: "Piston, segman, krank mili, biyel, supap, eksantrik, motor takozu, volan ve conta takımları.",
    imageUrl: "/images/products/motor-set.jpg",
    iconName: "Cog",
    displayOrder: 9,
  },
  {
    name: "Şanzıman & Aktarma",
    shortName: "Şanzıman",
    slug: "sanziman-aktarma",
    description: "Aks takımı, aks kafası, şaft, diferansiyel, volan, kavramalar ve otomatik şanzıman parçaları.",
    imageUrl: "/images/products/suspansiyon-set.jpg",
    iconName: "Gauge",
    displayOrder: 10,
  },
  {
    name: "Egzoz & Emisyon",
    shortName: "Egzoz",
    slug: "egzoz-emisyon",
    description: "Katalitik konvertör, DPF, EGR, egzoz manifoldu, susturucu, fleks ve emisyon sensörleri.",
    imageUrl: "/images/products/motor-set.jpg",
    iconName: "Gauge",
    displayOrder: 11,
  },
  {
    name: "Direksiyon & Fren Hidrolik",
    shortName: "Direksiyon",
    slug: "direksiyon-fren",
    description: "Direksiyon kremayeri, kutu, pompa, fren ana merkezi, servo, hortum ve el freni parçaları.",
    imageUrl: "/images/products/fren-set.jpg",
    iconName: "Shield",
    displayOrder: 12,
  },
  {
    name: "Lastik & Jant",
    shortName: "Lastik-Jant",
    slug: "lastik-jant",
    description: "Alaşım/çelik jant, bijon, somun, TPMS sensörü, yazlık ve kışlık lastikler.",
    imageUrl: "/images/products/kaporta-set.jpg",
    iconName: "Disc3",
    displayOrder: 13,
  },
  {
    name: "Sarf, Bakım & Aksesuar",
    shortName: "Sarf & Bakım",
    slug: "sarf-bakim",
    description: "Motor yağı, antifriz, fren hidroliği, akü, silecek, cam suyu ve bakım kimyasalları.",
    imageUrl: "/images/products/filtre-set.jpg",
    iconName: "Filter",
    displayOrder: 14,
  },
  {
    name: "İç Donanım & Aksesuar",
    shortName: "İç Donanım",
    slug: "ic-donanim",
    description: "Paspas, koltuk kılıfı, torpido, kapı döşemesi, multimedya, kamera ve park sensörü.",
    imageUrl: "/images/products/kaporta-set.jpg",
    iconName: "Shield",
    displayOrder: 15,
  },
];


const PART_SEED: SeedPartInput[] = [
  // 1. FREN SİSTEMİ
  {
    sku: "UCL-1001",
    oem: "34116858652",
    cross: "34116792219, 09.B337.21, 34116864906",
    name: "BMW 3 Serisi (F30 / G20) Ön Hava Kanallı Fren Diski Takımı",
    category: "fren-sistemi",
    manufacturer: "Brembo",
    quality: "Performans",
    price: 6850,
    compareAt: 7900,
    stock: 14,
    featured: true,
    bestSeller: true,
    shortDesc: "UV kaplamalı, yüksek karbonlu 312mm ön fren diski çifti. Titreşimsiz ve sessiz frenleme.",
    description: "Brembo UV kaplamalı yüksek karbon alaşımlı ön fren diski takımı, BMW F30 ve G20 kasa araçlarda orijinal fabrika standartlarının üzerinde ısı dağılımı ve korozyon direnci sunar. Paket içeriği sağ ve sol toplam 2 adet disktir.",
    specs: { "Çap": "312 mm", "Kalınlık": "24 mm", "Bijon Sayısı": "5", "Konum": "Ön Aks (Çift)", "Kaplama": "UV Anti-Korozyon", "Menşei": "İtalya" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2012, yearEnd: 2019, engine: "316i / 318i / 320i ED / 320d" },
      { brand: "bmw", model: "3-serisi-g20", yearStart: 2019, yearEnd: 2025, engine: "320i 1.6 / 320d" },
      { brand: "bmw", model: "1-serisi", yearStart: 2013, yearEnd: 2021, engine: "118i / 116d" },
    ],
  },
  {
    sku: "UCL-1002",
    oem: "5Q0615301F",
    cross: "5Q0615301H, 1K0615301AA, 09.9772.11",
    name: "VW Golf 7-8 / Passat B8 / A3 / Octavia Ön Fren Diski (312mm)",
    category: "fren-sistemi",
    manufacturer: "Bosch",
    quality: "A+ Eşdeğer",
    price: 4450,
    compareAt: 5200,
    stock: 22,
    featured: true,
    bestSeller: true,
    shortDesc: "MQB platformu uyumlu, yüksek ısı dayanımlı soğutmalı ön fren diski takımı (2 adet).",
    description: "Bosch OE sertifikalı ön fren diski seti, VAG grubu MQB platformu araçlarda (Golf, Passat, A3, Octavia, Leon, Formentor) birebir uyum sağlar. ECE-R90 onaylıdır.",
    specs: { "Çap": "312 mm", "Kalınlık": "25 mm", "Tip": "İçten Soğutmalı", "Bijon": "5x112", "Sertifika": "ECE-R90", "Paket": "2 Adet (Sağ/Sol)" },
    fitments: [
      { brand: "volkswagen", model: "golf-7", yearStart: 2012, yearEnd: 2020, engine: "1.4 TSI / 1.5 TSI / 1.6 TDI" },
      { brand: "volkswagen", model: "golf-8", yearStart: 2020, yearEnd: 2026, engine: "1.5 eTSI / 2.0 TDI" },
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "1.4 TSI / 1.5 TSI / 1.6 TDI" },
      { brand: "audi", model: "a3", yearStart: 2013, yearEnd: 2026, engine: "1.4 / 1.5 TFSI / 1.6 TDI" },
      { brand: "skoda", model: "octavia", yearStart: 2013, yearEnd: 2026, engine: "1.5 TSI / 1.6 TDI" },
      { brand: "seat", model: "leon", yearStart: 2013, yearEnd: 2025, engine: "1.4 / 1.5 TSI / 1.6 TDI" },
      { brand: "cupra", model: "formentor", yearStart: 2020, yearEnd: 2026, engine: "1.5 TSI" },
    ],
  },
  {
    sku: "UCL-1003",
    oem: "A0004206700",
    cross: "A0084201820, P50120, 0986494735",
    name: "Mercedes-Benz C Serisi (W205) & E Serisi (W213) Ön Seramik Fren Balatası",
    category: "fren-sistemi",
    manufacturer: "Orijinal OEM",
    quality: "Orijinal OEM",
    price: 3950,
    compareAt: 4500,
    stock: 18,
    featured: true,
    bestSeller: true,
    shortDesc: "Düşük toz üreten, sessiz ve kısa fren mesafeli ön aks fren balata takımı + ikaz fişi uyumlu.",
    description: "Mercedes-Benz W205 ve W213 kasa araçlar için üretilmiş orijinal ekipman standardında ön fren balata takımı. Jantlarda siyah balata tozu birikimini minimuma indirir.",
    specs: { "Konum": "Ön Aks", "Malzeme": "Düşük Metalik / Seramik", "Aşınma İkazı": "Sensör Hazırlıklı", "Genişlik": "144 mm", "Menşei": "Almanya" },
    fitments: [
      { brand: "mercedes-benz", model: "c-serisi-w205", yearStart: 2014, yearEnd: 2021, engine: "C180 / C200d / C200" },
      { brand: "mercedes-benz", model: "e-serisi-w213", yearStart: 2016, yearEnd: 2024, engine: "E180 / E200d" },
    ],
  },
  {
    sku: "UCL-1004",
    oem: "77367236",
    cross: "77368167, GDB2096, P23165",
    name: "Fiat Egea & Egea Cross Ön Fren Balata Takımı",
    category: "fren-sistemi",
    manufacturer: "Bosch",
    quality: "A+ Eşdeğer",
    price: 1290,
    compareAt: 1550,
    stock: 36,
    bestSeller: true,
    shortDesc: "Fiat Egea 1.3 / 1.6 Multijet ve 1.4 Fire motorlar için sessiz ön fren balatası.",
    description: "Şehir içi dur-kalk trafiğinde yüksek dayanım ve ses önleyici şim teknolojisine sahip Bosch ön fren balata seti.",
    specs: { "Konum": "Ön Aks", "Fren Sistemi": "ATE / TRW", "Paket": "4 Adet Balata", "Sertifika": "ECE-R90" },
    fitments: [
      { brand: "fiat", model: "egea", yearStart: 2015, yearEnd: 2026, engine: "1.4 Fire / 1.3 Mjet / 1.6 Mjet" },
      { brand: "fiat", model: "egea-cross", yearStart: 2021, yearEnd: 2026, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-1005",
    oem: "04465-02440",
    cross: "04465-F4010, P83164",
    name: "Toyota Corolla / C-HR Hybrid Ön Fren Balata Seti",
    category: "fren-sistemi",
    manufacturer: "Brembo",
    quality: "A+ Eşdeğer",
    price: 1980,
    stock: 19,
    shortDesc: "Rejeneratif frenleme ile tam uyumlu Corolla & C-HR ön fren balata takımı.",
    description: "Hibrit ve benzinli Toyota Corolla / C-HR modelleri için geliştirilmiş uzun ömürlü Brembo ön fren balatası.",
    specs: { "Konum": "Ön Aks", "Uyum": "Hibrit & Benzinli", "Paket": "1 Takım (4 Parça)", "Menşei": "İtalya" },
    fitments: [
      { brand: "toyota", model: "corolla", yearStart: 2019, yearEnd: 2026, engine: "1.5 / 1.6 / 1.8 Hybrid" },
      { brand: "toyota", model: "c-hr", yearStart: 2017, yearEnd: 2026, engine: "1.2 Turbo / 1.8 Hybrid" },
    ],
  },
  {
    sku: "UCL-1006",
    oem: "95B615301R",
    cross: "8R0615301E, 95B615301P",
    name: "Porsche Macan & Audi A6 Ön Delikli Performans Fren Diski",
    category: "fren-sistemi",
    manufacturer: "Brembo",
    quality: "Performans",
    price: 11900,
    compareAt: 13800,
    stock: 5,
    shortDesc: "345mm yüksek performanslı soğutmalı ön fren diski takımı.",
    description: "Yüksek hız ve ağır SUV frenleme gereksinimleri için üretilmiş Brembo yüksek karbon alaşımlı ön fren diski çifti.",
    specs: { "Çap": "345 mm", "Kalınlık": "30 mm", "Konum": "Ön Aks (Çift)", "Bijon": "5x112" },
    fitments: [
      { brand: "porsche", model: "macan", yearStart: 2014, yearEnd: 2025, engine: "2.0 TFSI / 3.0 S" },
      { brand: "porsche", model: "cayenne", yearStart: 2018, yearEnd: 2025, engine: "3.0 V6" },
      { brand: "audi", model: "a6-c8", yearStart: 2018, yearEnd: 2026, engine: "40 TDI / 45 TFSI" },
    ],
  },
  {
    sku: "UCL-1007",
    oem: "LR134696",
    cross: "LR095295, T4A20183",
    name: "Range Rover Evoque & Volvo XC60 Arka Fren Balata Takımı",
    category: "fren-sistemi",
    manufacturer: "Brembo",
    quality: "Orijinal OEM",
    price: 3450,
    stock: 9,
    shortDesc: "Elektronik park freni uyumlu premium SUV arka fren balata seti.",
    description: "Elektrikli el frenli yeni nesil Range Rover Evoque ve Volvo XC60 platformlarına tam uyumlu sessiz fren balatası.",
    specs: { "Konum": "Arka Aks", "Park Freni": "EPB Uyumlu", "Garanti": "24 Ay" },
    fitments: [
      { brand: "land-rover", model: "evoque", yearStart: 2018, yearEnd: 2026, engine: "2.0 D180 / 1.5 P300e" },
      { brand: "volvo", model: "xc60", yearStart: 2017, yearEnd: 2026, engine: "D4 / B4 AWD" },
    ],
  },

  // 2. MOTOR & TURBO
  {
    sku: "UCL-2001",
    oem: "04L198119A",
    cross: "04L198119D, CT1168WP1, KP15678XS",
    name: "VW / Audi / Skoda / Seat 1.6 & 2.0 TDI Triger Seti + Devirdaim",
    category: "motor-turbo",
    manufacturer: "Continental",
    quality: "Orijinal OEM",
    price: 8950,
    compareAt: 10400,
    stock: 11,
    featured: true,
    bestSeller: true,
    shortDesc: "Elektrikli valfli devirdaim pompası dahil komple Continental triger kayış kiti.",
    description: "VAG grubu EA288 1.6 TDI ve 2.0 TDI motorlar için triger kayışı, gergi rulmanı, avare bilyalar ve su pompası içeren eksiksiz bakım seti.",
    specs: { "Diş Sayısı": "145", "Genişlik": "25 mm", "İçerik": "Kayış + 3 Rulman + Devirdaim", "Menşei": "Almanya" },
    fitments: [
      { brand: "volkswagen", model: "golf-7", yearStart: 2013, yearEnd: 2020, engine: "1.6 TDI" },
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "1.6 TDI / 2.0 TDI" },
      { brand: "volkswagen", model: "tiguan", yearStart: 2016, yearEnd: 2024, engine: "2.0 TDI" },
      { brand: "audi", model: "a3", yearStart: 2013, yearEnd: 2021, engine: "1.6 TDI" },
      { brand: "audi", model: "a4-b9", yearStart: 2016, yearEnd: 2024, engine: "2.0 TDI" },
      { brand: "skoda", model: "superb", yearStart: 2015, yearEnd: 2025, engine: "1.6 TDI / 2.0 TDI" },
      { brand: "seat", model: "ateca", yearStart: 2016, yearEnd: 2024, engine: "1.6 TDI" },
    ],
  },
  {
    sku: "UCL-2002",
    oem: "11657642469",
    cross: "11657595351, 11657600890",
    name: "BMW F30 316i / 320i ED & F20 116i (N13) Komple Turboşarj",
    category: "motor-turbo",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 28500,
    compareAt: 32900,
    stock: 3,
    featured: true,
    shortDesc: "Sıfır kutulu, balans testi yapılmış, contalı komple twin-scroll turboşarj ünitesi.",
    description: "BMW N13B16 1.6 benzinli motorlar için fabrikasyon balanslı, wastegate aktüatörü üzerinde hazır komple turboşarj.",
    specs: { "Motor Kodu": "N13B16A", "Soğutma": "Su & Yağ Soğutmalı", "Durum": "Sıfır Orijinal Kutu", "Conta Seti": "Dahil" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2012, yearEnd: 2016, engine: "316i / 320i ED (N13)" },
      { brand: "bmw", model: "1-serisi", yearStart: 2012, yearEnd: 2016, engine: "116i / 118i (N13)" },
    ],
  },
  {
    sku: "UCL-2003",
    oem: "130C17480R",
    cross: "130C13191R, CT1184K1, 130C12023R",
    name: "Renault / Nissan / Dacia 1.5 dCi (K9K) Triger Kayış Seti",
    category: "motor-turbo",
    manufacturer: "Continental",
    quality: "Orijinal OEM",
    price: 3850,
    compareAt: 4400,
    stock: 17,
    bestSeller: true,
    shortDesc: "Megane 4, Clio 5, Qashqai ve Duster 1.5 dCi motorlar için orijinal triger seti.",
    description: "K9K 1.5 dCi ve Blue dCi motorların tamamına uyumlu Continental triger kayışı ve gergi rulman kiti.",
    specs: { "Motor Kodu": "K9K 1.5 dCi", "Diş Sayısı": "119", "Genişlik": "27 mm", "Menşei": "Almanya" },
    fitments: [
      { brand: "renault", model: "megane-4", yearStart: 2016, yearEnd: 2025, engine: "1.5 dCi / Blue dCi" },
      { brand: "renault", model: "clio-5", yearStart: 2019, yearEnd: 2024, engine: "1.5 Blue dCi" },
      { brand: "nissan", model: "qashqai", yearStart: 2014, yearEnd: 2021, engine: "1.5 dCi" },
      { brand: "dacia", model: "duster", yearStart: 2014, yearEnd: 2024, engine: "1.5 dCi" },
    ],
  },
  {
    sku: "UCL-2004",
    oem: "1638159880",
    cross: "1683460980, CT1228",
    name: "Peugeot / Opel / Citroën 1.2 PureTech Yeni Nesil Yağlı Triger Seti",
    category: "motor-turbo",
    manufacturer: "Orijinal OEM",
    quality: "Orijinal OEM",
    price: 5450,
    stock: 15,
    bestSeller: true,
    shortDesc: "Son revizyon güçlendirilmiş 1.2 PureTech (EB2) yağ içi triger kayış kiti.",
    description: "Stellantis grubu 1.2 PureTech turbo ve atmosferik motorlar için geliştirilmiş, aşınmaya karşı dayanıklı yeni nesil revizyonlu triger kayışı.",
    specs: { "Motor": "1.2 PureTech EB2", "Revizyon": "2025 Yeni Nesil", "Tip": "Yağ İçi Çalışan Kayış" },
    fitments: [
      { brand: "peugeot", model: "3008", yearStart: 2017, yearEnd: 2025, engine: "1.2 PureTech" },
      { brand: "peugeot", model: "2008", yearStart: 2019, yearEnd: 2026, engine: "1.2 PureTech" },
      { brand: "peugeot", model: "308", yearStart: 2015, yearEnd: 2026, engine: "1.2 PureTech" },
      { brand: "opel", model: "corsa-f", yearStart: 2019, yearEnd: 2026, engine: "1.2 / 1.2 Turbo" },
      { brand: "opel", model: "astra", yearStart: 2022, yearEnd: 2026, engine: "1.2 Turbo" },
      { brand: "citroen", model: "c4", yearStart: 2020, yearEnd: 2026, engine: "1.2 PureTech" },
    ],
  },
  {
    sku: "UCL-2005",
    oem: "623338909",
    cross: "55249033, 55250934",
    name: "Fiat Egea & Doblo 1.3 Multijet Debriyaj Baskı Balata Seti",
    category: "motor-turbo",
    manufacturer: "LuK",
    quality: "Orijinal OEM",
    price: 4950,
    stock: 12,
    shortDesc: "Yumuşak pedal hissi ve uzun ömürlü LuK RepSet debriyaj baskı balata takımı.",
    description: "Fiat 1.3 Multijet Euro 5 ve Euro 6 motorlu Egea ve Doblo araçlar için yüksek tork dayanımlı orijinal LuK debriyaj seti.",
    specs: { "Çap": "220 mm", "İçerik": "Baskı + Balata", "Motor": "1.3 Multijet 95 HP", "Menşei": "Almanya" },
    fitments: [
      { brand: "fiat", model: "egea", yearStart: 2015, yearEnd: 2025, engine: "1.3 Multijet" },
      { brand: "fiat", model: "doblo", yearStart: 2012, yearEnd: 2023, engine: "1.3 Multijet" },
    ],
  },
  {
    sku: "UCL-2006",
    oem: "1805975",
    cross: "CM5G-6K288-AA, CT1189K1",
    name: "Ford Focus & Kuga 1.5 TDCi / EcoBlue Triger & Gergi Seti",
    category: "motor-turbo",
    manufacturer: "Continental",
    quality: "A+ Eşdeğer",
    price: 4650,
    stock: 9,
    shortDesc: "Ford 1.5 dizel motorlar için tam uyumlu triger kayışı ve rulman takımı.",
    description: "Focus, Kuga ve Transit Courier 1.5 TDCi / EcoBlue araçlar için Continental kalitesinde eksiksiz zamanlama kiti.",
    specs: { "Motor": "1.5 TDCi / EcoBlue", "Diş Sayısı": "141", "Garanti": "24 Ay" },
    fitments: [
      { brand: "ford", model: "focus", yearStart: 2015, yearEnd: 2025, engine: "1.5 TDCi / 1.5 EcoBlue" },
      { brand: "ford", model: "kuga", yearStart: 2017, yearEnd: 2025, engine: "1.5 EcoBlue" },
      { brand: "ford", model: "transit-courier", yearStart: 2015, yearEnd: 2025, engine: "1.5 TDCi" },
    ],
  },

  // 3. FİLTRE & BAKIM
  {
    sku: "UCL-3001",
    oem: "11428575211",
    cross: "HU6014/1z, 13718507320, 64119237555",
    name: "BMW F30 / G20 / G30 3'lü Periyodik Bakım Filtre Seti (Karbonlu)",
    category: "filtre-bakim",
    manufacturer: "Mann-Filter",
    quality: "Orijinal OEM",
    price: 2790,
    compareAt: 3350,
    stock: 28,
    featured: true,
    bestSeller: true,
    shortDesc: "Yağ + Hava + Aktif Karbonlu Polen Filtresi. Alman Mann-Filter orijinal kutulu set.",
    description: "BMW B47/B48 dizel ve benzinli motorlar için Mann-Filter marka 3 parçalı periyodik bakım seti. Koku ve partikül tutan aktif karbon polen filtresi dahildir.",
    specs: { "Set İçeriği": "Yağ + Hava + Karbon Polen", "Marka": "Mann-Filter", "Menşei": "Almanya", "Bakım Aralığı": "10.000 - 15.000 km" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2015, yearEnd: 2019, engine: "318i / 320d" },
      { brand: "bmw", model: "3-serisi-g20", yearStart: 2019, yearEnd: 2026, engine: "320i / 320d" },
      { brand: "bmw", model: "5-serisi-g30", yearStart: 2017, yearEnd: 2024, engine: "520i / 520d" },
    ],
  },
  {
    sku: "UCL-3002",
    oem: "04E115561H",
    cross: "W712/95, 5Q0129620B, CUK26009",
    name: "VW Golf 7-8 / Passat B8 / A3 / Octavia 1.4 & 1.5 TSI Filtre Bakım Seti",
    category: "filtre-bakim",
    manufacturer: "Mann-Filter",
    quality: "Orijinal OEM",
    price: 2150,
    compareAt: 2600,
    stock: 42,
    featured: true,
    bestSeller: true,
    shortDesc: "TSI / TFSI benzinli motorlar için 3'lü Mann-Filter periyodik bakım seti.",
    description: "Golf 7, Golf 8, Passat B8, Tiguan, Audi A3, Skoda Octavia, Seat Leon ve Cupra Formentor 1.4/1.5 TSI motorları için eksiksiz filtre paketi.",
    specs: { "Set İçeriği": "Yağ (W712/95) + Hava + Karbon Polen", "Motor": "1.0 / 1.4 / 1.5 TSI", "Menşei": "Almanya" },
    fitments: [
      { brand: "volkswagen", model: "golf-7", yearStart: 2012, yearEnd: 2020, engine: "1.2 / 1.4 / 1.5 TSI" },
      { brand: "volkswagen", model: "golf-8", yearStart: 2020, yearEnd: 2026, engine: "1.0 / 1.5 eTSI" },
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "1.4 / 1.5 TSI" },
      { brand: "volkswagen", model: "polo-aw", yearStart: 2017, yearEnd: 2026, engine: "1.0 TSI" },
      { brand: "audi", model: "a3", yearStart: 2013, yearEnd: 2026, engine: "1.0 / 1.4 / 1.5 TFSI" },
      { brand: "skoda", model: "octavia", yearStart: 2013, yearEnd: 2026, engine: "1.0 / 1.5 TSI" },
      { brand: "seat", model: "leon", yearStart: 2013, yearEnd: 2025, engine: "1.0 / 1.4 / 1.5 TSI" },
      { brand: "cupra", model: "formentor", yearStart: 2020, yearEnd: 2026, engine: "1.5 TSI" },
    ],
  },
  {
    sku: "UCL-3003",
    oem: "55238665",
    cross: "51977574, 52023346, HU7006z",
    name: "Fiat Egea 1.3 & 1.6 Multijet 4'lü Filtre Bakım Seti (Mazot Dahil)",
    category: "filtre-bakim",
    manufacturer: "Bosch",
    quality: "A+ Eşdeğer",
    price: 1690,
    compareAt: 1990,
    stock: 50,
    bestSeller: true,
    shortDesc: "Yağ, hava, polen ve yakıt (mazot) filtresi dahil tam bakım paketi.",
    description: "Fiat Egea Sedan, Hatchback ve Cross 1.3 / 1.6 Multijet dizel araçlar için yüksek filtrasyon kapasiteli Bosch 4'lü bakım seti.",
    specs: { "Set İçeriği": "Yağ + Hava + Polen + Mazot", "Yakıt": "Dizel (Multijet)", "Garanti": "24 Ay" },
    fitments: [
      { brand: "fiat", model: "egea", yearStart: 2015, yearEnd: 2026, engine: "1.3 Multijet / 1.6 Multijet" },
      { brand: "fiat", model: "egea-cross", yearStart: 2021, yearEnd: 2026, engine: "1.6 Multijet" },
    ],
  },
  {
    sku: "UCL-3004",
    oem: "26300-35505",
    cross: "26300-35504, W811/80",
    name: "Hyundai Tucson / i20 & Kia Sportage 3'lü Filtre Bakım Seti",
    category: "filtre-bakim",
    manufacturer: "Mann-Filter",
    quality: "Orijinal OEM",
    price: 1850,
    stock: 27,
    shortDesc: "Hyundai & Kia benzinli/hibrit motorlar için yağ, hava ve aktif karbon polen seti.",
    description: "Orijinal ekipman kalitesinde Mann-Filter 3'lü bakım seti; motor içi basıncı dengeler ve kabin havasını polen/tozdan arındırır.",
    specs: { "Set İçeriği": "Yağ + Hava + Polen", "Uyum": "Hyundai & Kia", "Menşei": "Almanya / Kore" },
    fitments: [
      { brand: "hyundai", model: "tucson", yearStart: 2015, yearEnd: 2026, engine: "1.6 T-GDI / Hibrit" },
      { brand: "hyundai", model: "i20", yearStart: 2015, yearEnd: 2026, engine: "1.2 / 1.4 MPI" },
      { brand: "hyundai", model: "elantra", yearStart: 2016, yearEnd: 2025, engine: "1.6 MPI" },
      { brand: "kia", model: "sportage", yearStart: 2016, yearEnd: 2026, engine: "1.6 T-GDI / Hibrit" },
      { brand: "kia", model: "stonic", yearStart: 2018, yearEnd: 2026, engine: "1.4 MPI" },
    ],
  },
  {
    sku: "UCL-3005",
    oem: "15400-RTA-003",
    cross: "15400-PLM-A02, W610/6",
    name: "Honda Civic (FC5 / FE) & CR-V Periyodik Bakım Filtre Seti",
    category: "filtre-bakim",
    manufacturer: "Mann-Filter",
    quality: "Orijinal OEM",
    price: 1920,
    stock: 23,
    shortDesc: "1.6 i-VTEC ve 1.5 VTEC Turbo Honda modelleri için 3'lü bakım seti.",
    description: "Honda Civic ve CR-V araçların motor sağlığını koruyan yüksek verimli Mann-Filter yağ, hava ve karbonlu polen filtresi seti.",
    specs: { "Set İçeriği": "Yağ + Hava + Karbon Polen", "Motor": "1.5 Turbo / 1.6 i-VTEC" },
    fitments: [
      { brand: "honda", model: "civic", yearStart: 2016, yearEnd: 2026, engine: "1.6 i-VTEC / 1.5 VTEC Turbo" },
      { brand: "honda", model: "cr-v", yearStart: 2017, yearEnd: 2026, engine: "1.5 VTEC Turbo" },
    ],
  },
  {
    sku: "UCL-3006",
    oem: "04152-YZZA6",
    cross: "17801-21060, HU6006z",
    name: "Toyota Corolla / Yaris & Suzuki Vitara Yağ + Hava + Polen Seti",
    category: "filtre-bakim",
    manufacturer: "Denso",
    quality: "Orijinal OEM",
    price: 1790,
    stock: 31,
    shortDesc: "Japon Denso fabrika çıkışı kalitesinde periyodik bakım filtre kiti.",
    description: "Toyota Corolla, Yaris ve Suzuki Vitara araçlar için düşük basınç kayıplı ve yüksek partikül tutuşlu bakım seti.",
    specs: { "Set İçeriği": "3'lü Filtre Kiti", "Menşei": "Japonya" },
    fitments: [
      { brand: "toyota", model: "corolla", yearStart: 2014, yearEnd: 2026, engine: "1.5 / 1.6 VVT-i / 1.8 Hybrid" },
      { brand: "toyota", model: "yaris", yearStart: 2019, yearEnd: 2026, engine: "1.5 Hybrid" },
      { brand: "suzuki", model: "vitara", yearStart: 2015, yearEnd: 2026, engine: "1.4 Boosterjet / 1.6 VVT" },
    ],
  },
  {
    sku: "UCL-3007",
    oem: "PE01-14-302B",
    cross: "PY8W-14-302, W6018",
    name: "Mazda CX-5 Skyactiv Periyodik Filtre Bakım Seti",
    category: "filtre-bakim",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 2350,
    stock: 11,
    shortDesc: "Skyactiv-G 2.0 motorlar için orijinal kalite 3'lü Mahle filtre kiti.",
    description: "Mazda Skyactiv yüksek sıkıştırmalı motorlar için özel üretilmiş Mahle yağ, hava ve kabin filtresi seti.",
    specs: { "Set İçeriği": "Yağ + Hava + Polen", "Motor": "2.0 Skyactiv-G" },
    fitments: [
      { brand: "mazda", model: "cx-5", yearStart: 2017, yearEnd: 2025, engine: "2.0 Skyactiv-G" },
    ],
  },
  {
    sku: "UCL-3008",
    oem: "152095084R",
    cross: "165467860R, 272774812R",
    name: "Renault Megane 4 / Austral & Nissan Qashqai 1.3 TCe Filtre Seti",
    category: "filtre-bakim",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 1990,
    stock: 25,
    shortDesc: "1.3 TCe / DIG-T motorlar için tam uyumlu 3'lü bakım filtre seti.",
    description: "Renault-Nissan-Mercedes ortak üretimi 1.3 turbo benzinli motorlar için Mahle marka 3'lü bakım paketi.",
    specs: { "Motor": "1.3 TCe / 1.3 DIG-T", "Set": "Yağ + Hava + Karbon Polen" },
    fitments: [
      { brand: "renault", model: "megane-4", yearStart: 2018, yearEnd: 2026, engine: "1.3 TCe" },
      { brand: "renault", model: "austral", yearStart: 2022, yearEnd: 2026, engine: "1.3 TCe" },
      { brand: "nissan", model: "qashqai", yearStart: 2019, yearEnd: 2026, engine: "1.3 DIG-T" },
      { brand: "nissan", model: "juke", yearStart: 2019, yearEnd: 2026, engine: "1.0 DIG-T" },
      { brand: "mercedes-benz", model: "a-serisi-w177", yearStart: 2018, yearEnd: 2026, engine: "A180 / A200" },
      { brand: "dacia", model: "sandero-stepway", yearStart: 2020, yearEnd: 2026, engine: "1.0 TCe" },
    ],
  },

  // 4. SÜSPANSİYON & ÖN TAKIM
  {
    sku: "UCL-4001",
    oem: "543025552R",
    cross: "543029563R, 318021",
    name: "Renault Megane 4 Ön Gazlı Amortisör (Sağ/Sol Uyumlu)",
    category: "suspansiyon-on-takim",
    manufacturer: "Sachs",
    quality: "Orijinal OEM",
    price: 3650,
    compareAt: 4250,
    stock: 16,
    featured: true,
    shortDesc: "Alman Sachs çift tüplü gazlı ön amortisör. Konforlu sürüş ve yüksek yol tutuş.",
    description: "Renault Megane 4 sedan ve hatchback modelleri için fabrika çıkışı sürüş karakteristiğini geri kazandıran Sachs gaz basınçlı ön amortisör (adet fiyatıdır).",
    specs: { "Tip": "Gaz Basınçlı Çift Tüp", "Konum": "Ön Aks", "Satış Birimi": "1 Adet", "Menşei": "Almanya" },
    fitments: [
      { brand: "renault", model: "megane-4", yearStart: 2016, yearEnd: 2026, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-4002",
    oem: "31126852991",
    cross: "31126852992, 3691501",
    name: "BMW F30 / F10 Ön Alüminyum Eğri Salıncak (Rotilli & Burçlu)",
    category: "suspansiyon-on-takim",
    manufacturer: "Lemförder",
    quality: "Orijinal OEM",
    price: 4850,
    compareAt: 5600,
    stock: 10,
    bestSeller: true,
    shortDesc: "Dövme alüminyum gövde, hidromount burçlu orijinal Lemförder ön salıncak.",
    description: "BMW ön takımında direksiyon hassasiyetini ve frenlemedeki stabiliteyi koruyan ZF Lemförder marka alüminyum salıncak.",
    specs: { "Malzeme": "Dövme Alüminyum", "Konum": "Ön Alt Sol", "Burç": "Hidrolik Burç Dahil", "Menşei": "Almanya" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2012, yearEnd: 2019, engine: "Tüm Motorlar" },
      { brand: "bmw", model: "5-serisi-f10", yearStart: 2010, yearEnd: 2017, engine: "520i / 520d" },
    ],
  },
  {
    sku: "UCL-4003",
    oem: "5Q0413031CN",
    cross: "22-230539, 315911",
    name: "VW Passat B8 / Golf 7 / Tiguan / Superb Ön Amortisör (B4 Serisi)",
    category: "suspansiyon-on-takim",
    manufacturer: "Bilstein",
    quality: "Performans",
    price: 5150,
    stock: 8,
    shortDesc: "Bilstein B4 OE Replacement 55mm kovan çaplı ön gazlı amortisör.",
    description: "Alman Bilstein B4 serisi gaz basınçlı amortisör, standart süspansiyonlu MQB araçlarda üstün viraj hakimiyeti ve uzun kullanım ömrü sağlar.",
    specs: { "Kovan Çapı": "55 mm", "Seri": "Bilstein B4", "Konum": "Ön Aks", "Menşei": "Almanya" },
    fitments: [
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "Tüm Motorlar" },
      { brand: "volkswagen", model: "golf-7", yearStart: 2013, yearEnd: 2020, engine: "1.4 TSI / 1.5 TSI / 1.6 TDI" },
      { brand: "volkswagen", model: "tiguan", yearStart: 2016, yearEnd: 2024, engine: "1.5 TSI / 2.0 TDI" },
      { brand: "skoda", model: "superb", yearStart: 2015, yearEnd: 2025, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-4004",
    oem: "9819290080",
    cross: "9819290180, 3968401",
    name: "Peugeot 3008 / Citroën C5 Aircross / Opel Grandland Ön Salıncak",
    category: "suspansiyon-on-takim",
    manufacturer: "Lemförder",
    quality: "Orijinal OEM",
    price: 4250,
    stock: 13,
    shortDesc: "EMP2 platformu SUV araçlar için rotilli ve burçlu ön alt salıncak.",
    description: "Peugeot 3008, Citroën C5 Aircross ve Opel Mokka/Grandland modellerinde ön takım seslerini kesen orijinal kalite salıncak.",
    specs: { "Platform": "EMP2", "Konum": "Ön Alt", "İçerik": "Rotil + Burç Dahil" },
    fitments: [
      { brand: "peugeot", model: "3008", yearStart: 2016, yearEnd: 2025, engine: "Tüm Motorlar" },
      { brand: "citroen", model: "c5-aircross", yearStart: 2019, yearEnd: 2026, engine: "Tüm Motorlar" },
      { brand: "opel", model: "mokka", yearStart: 2018, yearEnd: 2026, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-4005",
    oem: "31476447",
    cross: "31687948, 32246041",
    name: "Volvo XC40 & XC60 Ön Z-Rot (Viraj Demir Askı Rotu) Takımı",
    category: "suspansiyon-on-takim",
    manufacturer: "Febi Bilstein",
    quality: "A+ Eşdeğer",
    price: 1680,
    stock: 20,
    shortDesc: "Güçlendirilmiş mafsallı sağ/sol ön viraj askı rotu çifti.",
    description: "Volvo XC40 ve XC60 araçlarda bozuk yollardaki lokurtu sesini ortadan kaldıran Febi Bilstein Z-rot takımı.",
    specs: { "Uzunluk": "305 mm", "Paket": "2 Adet (Sağ/Sol)", "Somun": "Dahil" },
    fitments: [
      { brand: "volvo", model: "xc40", yearStart: 2018, yearEnd: 2026, engine: "Tüm Motorlar" },
      { brand: "volvo", model: "xc60", yearStart: 2017, yearEnd: 2026, engine: "Tüm Motorlar" },
    ],
  },

  // 5. AYDINLATMA & FAR
  {
    sku: "UCL-5001",
    oem: "A2059067303",
    cross: "A2059067403, 1EX011898-511",
    name: "Mercedes-Benz C Serisi (W205) LED High Performance Sol Ön Far",
    category: "aydinlatma-far",
    manufacturer: "Hella",
    quality: "Orijinal OEM",
    price: 26900,
    compareAt: 31500,
    stock: 4,
    featured: true,
    shortDesc: "Orijinal Hella üretim LED High Performance ön far. Gündüz LED şeritli.",
    description: "Mercedes-Benz W205 kasa (2014-2018) araçlar için birebir fabrika çıkışı Hella LED ön far ünitesi. Soket ve ayak bağlantıları %100 orijinaldir.",
    specs: { "Teknoloji": "LED High Performance", "Konum": "Sol Ön (Sürücü)", "Üretici": "Hella", "Menşei": "Almanya" },
    fitments: [
      { brand: "mercedes-benz", model: "c-serisi-w205", yearStart: 2014, yearEnd: 2019, engine: "C180 / C200d / C200" },
    ],
  },
  {
    sku: "UCL-5002",
    oem: "63117419633",
    cross: "63117419634, 63118496159",
    name: "BMW 3 Serisi (F30 LCI) Full LED Ön Far Sağ / Sol",
    category: "aydinlatma-far",
    manufacturer: "Hella",
    quality: "Orijinal OEM",
    price: 24500,
    stock: 3,
    shortDesc: "F30 makyajlı kasa Full LED angel gözlü orijinal ön far ünitesi.",
    description: "BMW 3 Serisi F30 LCI (2015-2019) araçlara tam uyumlu, yüksek aydınlatma güçlü Full LED ön far.",
    specs: { "Teknoloji": "Full LED", "Konum": "Sol Ön", "ECE Onayı": "Var", "Garanti": "24 Ay" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2015, yearEnd: 2019, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-5003",
    oem: "260602454R",
    cross: "260103152R, 44496",
    name: "Renault Clio 5 Pure Vision Full LED Ön Far (Sol)",
    category: "aydinlatma-far",
    manufacturer: "Valeo",
    quality: "Orijinal OEM",
    price: 12800,
    compareAt: 14500,
    stock: 7,
    shortDesc: "C formlu LED gündüz farlı orijinal Valeo Clio 5 ön far.",
    description: "Renault Clio 5 (2019-2024) tüm paketler ile uyumlu Valeo Pure Vision LED ön far.",
    specs: { "Teknoloji": "Pure Vision LED", "Konum": "Sol Ön", "Üretici": "Valeo" },
    fitments: [
      { brand: "renault", model: "clio-5", yearStart: 2019, yearEnd: 2024, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-5004",
    oem: "52148731",
    cross: "52010287, 52148732",
    name: "Fiat Egea & Egea Cross LED Gündüzlü Sağ Ön Far",
    category: "aydinlatma-far",
    manufacturer: "Valeo",
    quality: "A+ Eşdeğer",
    price: 7450,
    stock: 9,
    shortDesc: "Makyajlı Egea / Egea Cross uyumlu LED DRL şeritli sağ ön far.",
    description: "Yüksek UV dayanımlı polikarbon camlı, sararma yapmayan Fiat Egea / Egea Cross sağ ön far.",
    specs: { "Konum": "Sağ Ön (Yolcu)", "DRL": "LED Gündüz Farlı", "Motor": "Far Ayar Motoru Dahil" },
    fitments: [
      { brand: "fiat", model: "egea", yearStart: 2020, yearEnd: 2026, engine: "Tüm Motorlar" },
      { brand: "fiat", model: "egea-cross", yearStart: 2021, yearEnd: 2026, engine: "Tüm Motorlar" },
    ],
  },

  // 6. KAPORTA & DIŞ AKSAM
  {
    sku: "UCL-6001",
    oem: "51138072085",
    cross: "51138494003",
    name: "BMW 3 Serisi (G20) Parlak Siyah M-Sport Ön Panjur (Böbrek)",
    category: "kaporta-dis-aksam",
    manufacturer: "Orijinal OEM",
    quality: "Orijinal OEM",
    price: 5900,
    compareAt: 6800,
    stock: 10,
    shortDesc: "Piano black yüksek kalite ABS malzeme, birebir tırnaklı G20 ön panjur.",
    description: "BMW G20 (2019-2022) araçlar için solmaya karşı dayanıklı parlak siyah ön ızgara panjur. Aktif hava klapesi ve kamera yuvası uyumludur.",
    specs: { "Renk": "Piano Black (Parlak Siyah)", "Malzeme": "OEM ABS", "Montaj": "Birebir Klipsli" },
    fitments: [
      { brand: "bmw", model: "3-serisi-g20", yearStart: 2019, yearEnd: 2023, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-6002",
    oem: "3G1857507DM",
    cross: "3G1857508DM",
    name: "VW Passat B8 Elektrikli Katlanır Isıtmalı Sol Yan Ayna (Sinyalli)",
    category: "kaporta-dis-aksam",
    manufacturer: "Orijinal OEM",
    quality: "A+ Eşdeğer",
    price: 6450,
    stock: 6,
    shortDesc: "9 pinli, elektrikli katlanır, LED sinyalli, astarlı kapaklı komple sol ayna.",
    description: "Volkswagen Passat B8 (2015-2023) araçlar için ısıtmalı asferik camlı ve LED sinyalli komple sol yan dikiz aynası.",
    specs: { "Konum": "Sol (Sürücü)", "Özellik": "Katlanır + Isıtmalı + Sinyalli", "Soket": "9 Pin", "Kapak": "Boyaya Hazır Astarlı" },
    fitments: [
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "Tüm Motorlar" },
    ],
  },
  {
    sku: "UCL-6003",
    oem: "A2068804200",
    cross: "A2068804100",
    name: "Mercedes-Benz C Serisi (W206) AMG Yıldızlı Ön Panjur",
    category: "kaporta-dis-aksam",
    manufacturer: "Orijinal OEM",
    quality: "Performans",
    price: 9800,
    stock: 4,
    shortDesc: "W206 AMG paket uyumlu krom yıldız desenli ön ızgara panjur.",
    description: "Yeni kasa Mercedes-Benz C Serisi W206 için hassas kalıp, 360 derece ön kamera uyumlu ön panjur.",
    specs: { "Kasa": "W206", "Desen": "Star Pattern AMG", "Kamera Uyumu": "360° Uyumlu" },
    fitments: [
      { brand: "mercedes-benz", model: "c-serisi-w206", yearStart: 2021, yearEnd: 2026, engine: "C200 / C220d" },
    ],
  },
  {
    sku: "UCL-6004",
    oem: "76258-TEA-T01",
    cross: "76208-TEA-T01",
    name: "Honda Civic (FC5) Elektrikli Katlanır LED Sinyalli Yan Ayna",
    category: "kaporta-dis-aksam",
    manufacturer: "Orijinal OEM",
    quality: "A+ Eşdeğer",
    price: 5350,
    stock: 8,
    shortDesc: "Civic FC5 (2016-2021) elektrikli ısıtmalı ve katlanır sol yan ayna.",
    description: "Birebir soket uyumlu, rüzgar sesi yapmayan Honda Civic FC5 komple yan dikiz aynası.",
    specs: { "Konum": "Sol", "Özellik": "Elektrikli + Isıtmalı + LED Sinyal", "Garanti": "24 Ay" },
    fitments: [
      { brand: "honda", model: "civic", yearStart: 2016, yearEnd: 2021, engine: "Tüm Motorlar" },
    ],
  },

  // 7. ELEKTRİK & SENSÖR
  {
    sku: "UCL-7001",
    oem: "12138616153",
    cross: "12137594596, 0221504470, 12138647689",
    name: "BMW F30 / F10 / F20 Ateşleme Bobini Takımı (4 Adet)",
    category: "elektrik-sensor",
    manufacturer: "Bosch",
    quality: "Orijinal OEM",
    price: 4600,
    compareAt: 5300,
    stock: 21,
    bestSeller: true,
    shortDesc: "Tekleme ve arıza lambası sorununu çözen orijinal Bosch 4'lü bobin seti.",
    description: "BMW benzinli N13, N20 ve N55 motorlarda yüksek voltaj kararlılığı sunan orijinal Bosch ateşleme bobini takımı (4 adet).",
    specs: { "Paket": "4 Adet Bobin", "Voltaj": "12V", "Pin Sayısı": "3 Pin", "Menşei": "Almanya" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2012, yearEnd: 2019, engine: "316i / 320i ED / 328i" },
      { brand: "bmw", model: "5-serisi-f10", yearStart: 2011, yearEnd: 2017, engine: "520i 1.6 / 528i" },
      { brand: "bmw", model: "1-serisi", yearStart: 2012, yearEnd: 2019, engine: "116i / 118i" },
    ],
  },
  {
    sku: "UCL-7002",
    oem: "04E905601B",
    cross: "94968, PKER7A8EGS",
    name: "VW / Audi / Skoda / Seat 1.4 & 1.5 TSI Lazer Platin Buji Seti (4'lü)",
    category: "elektrik-sensor",
    manufacturer: "NGK",
    quality: "Orijinal OEM",
    price: 2290,
    stock: 34,
    featured: true,
    shortDesc: "NGK Laser Platinum 60.000 km ömürlü orijinal ateşleme buji seti.",
    description: "VAG grubu TSI / TFSI turbo benzinli motorlar için yakıt tasarrufu ve kararlı ateşleme sağlayan Japon NGK platin buji takımı.",
    specs: { "Tip": "Laser Platinum", "Paket": "4 Adet", "Diş Ölçüsü": "M12 x 1.25", "Menşei": "Japonya" },
    fitments: [
      { brand: "volkswagen", model: "golf-7", yearStart: 2013, yearEnd: 2020, engine: "1.4 TSI / 1.5 TSI" },
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "1.4 TSI / 1.5 TSI" },
      { brand: "audi", model: "a3", yearStart: 2013, yearEnd: 2025, engine: "1.4 / 1.5 TFSI" },
      { brand: "skoda", model: "octavia", yearStart: 2014, yearEnd: 2025, engine: "1.4 / 1.5 TSI" },
      { brand: "seat", model: "leon", yearStart: 2014, yearEnd: 2025, engine: "1.4 / 1.5 TSI" },
      { brand: "cupra", model: "formentor", yearStart: 2020, yearEnd: 2026, engine: "1.5 TSI" },
    ],
  },
  {
    sku: "UCL-7003",
    oem: "231004260R",
    cross: "TG15C184, 0125711048",
    name: "Renault Megane 4 / Dacia Duster / Qashqai 150A Şarj Dinamosu",
    category: "elektrik-sensor",
    manufacturer: "Valeo",
    quality: "Orijinal OEM",
    price: 11200,
    stock: 5,
    shortDesc: "Start-Stop uyumlu, serbest kasnaklı 150 Amper sıfır Valeo alternatör.",
    description: "Yüksek elektrik tüketimli ve Start-Stop özellikli Renault, Dacia ve Nissan modelleri için orijinal Valeo şarj dinamosu.",
    specs: { "Akım": "150 A", "Voltaj": "14 V", "Kasnak": "Serbest Dönüşlü (6 Kanallı)", "Durum": "Sıfır" },
    fitments: [
      { brand: "renault", model: "megane-4", yearStart: 2016, yearEnd: 2025, engine: "1.5 dCi / 1.3 TCe" },
      { brand: "dacia", model: "duster", yearStart: 2015, yearEnd: 2024, engine: "1.5 dCi" },
      { brand: "nissan", model: "qashqai", yearStart: 2015, yearEnd: 2023, engine: "1.5 dCi" },
    ],
  },
  {
    sku: "UCL-7004",
    oem: "27300-2E601",
    cross: "27300-2E000, U5341",
    name: "Hyundai Tucson / Elantra & Kia Sportage Ateşleme Bobini",
    category: "elektrik-sensor",
    manufacturer: "NGK",
    quality: "A+ Eşdeğer",
    price: 1450,
    stock: 19,
    shortDesc: "1.6 MPI / GDI motorlara uyumlu yüksek dayanımlı tekli ateşleme bobini.",
    description: "Isıya dayanıklı epoksi reçine gövdeli, uzun ömürlü NGK ateşleme bobini.",
    specs: { "Satış Birimi": "1 Adet", "Pin": "2 Pin", "Voltaj": "12V" },
    fitments: [
      { brand: "hyundai", model: "tucson", yearStart: 2015, yearEnd: 2022, engine: "1.6 GDI / T-GDI" },
      { brand: "hyundai", model: "elantra", yearStart: 2016, yearEnd: 2024, engine: "1.6 MPI" },
      { brand: "kia", model: "sportage", yearStart: 2016, yearEnd: 2023, engine: "1.6 GDI / T-GDI" },
    ],
  },

  // 8. SOĞUTMA & KLİMA
  {
    sku: "UCL-8001",
    oem: "11518638026",
    cross: "11517644809, 11518623576",
    name: "BMW F30 / G20 / G30 (B48) Su Pompası (Devirdaim) & Termostat",
    category: "sogutma-klima",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 6950,
    compareAt: 7950,
    stock: 9,
    featured: true,
    shortDesc: "B48 / B38 motorlar için metal pervanelli contalı devirdaim pompası.",
    description: "BMW yeni nesil B48 ve B38 motorlarda su eksiltme ve hararet riskine karşı geliştirilmiş Mahle orijinal kalite devirdaim pompası.",
    specs: { "Motor": "B38 / B48", "Conta": "Dahil", "Malzeme": "Alüminyum Gövde", "Garanti": "24 Ay" },
    fitments: [
      { brand: "bmw", model: "3-serisi-f30", yearStart: 2015, yearEnd: 2019, engine: "318i / 320i B48" },
      { brand: "bmw", model: "3-serisi-g20", yearStart: 2019, yearEnd: 2026, engine: "320i 1.6 / 2.0" },
      { brand: "bmw", model: "5-serisi-g30", yearStart: 2017, yearEnd: 2024, engine: "520i 1.6 / 530i" },
    ],
  },
  {
    sku: "UCL-8002",
    oem: "5Q0121251GN",
    cross: "5Q0121251EP, CR2093000P",
    name: "VW Golf 7 / Passat B8 / A3 / Octavia Alüminyum Su Radyatörü",
    category: "sogutma-klima",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 7850,
    stock: 7,
    shortDesc: "Mahle-Behr yüksek verimli alüminyum motor soğutma radyatörü.",
    description: "VAG grubu MQB araçlarda sıcak iklim ve yoğun trafikte maksimum ısı transferi sağlayan alüminyum petekli su radyatörü.",
    specs: { "Ölçü": "650 x 395 x 22 mm", "Malzeme": "Alüminyum / PA66", "Üretici": "Mahle Behr" },
    fitments: [
      { brand: "volkswagen", model: "golf-7", yearStart: 2013, yearEnd: 2020, engine: "1.4 TSI / 1.6 TDI" },
      { brand: "volkswagen", model: "passat-b8", yearStart: 2015, yearEnd: 2024, engine: "1.4 / 1.5 TSI / 1.6 TDI" },
      { brand: "audi", model: "a3", yearStart: 2013, yearEnd: 2022, engine: "1.4 TFSI / 1.6 TDI" },
      { brand: "skoda", model: "octavia", yearStart: 2013, yearEnd: 2022, engine: "1.4 / 1.5 TSI / 1.6 TDI" },
    ],
  },
  {
    sku: "UCL-8003",
    oem: "A2742000715",
    cross: "A2742003400, A2742003100",
    name: "Mercedes-Benz W205 C180 & W213 E180 (M274) Elektrikli Termostat",
    category: "sogutma-klima",
    manufacturer: "Mahle",
    quality: "Orijinal OEM",
    price: 5450,
    stock: 11,
    shortDesc: "M274 1.6 / 2.0 benzinli motorlar için komple gövdeli ve sensörlü termostat.",
    description: "Mercedes C180 (W205) ve E180 (W213) araçlarda kronik termostat arızası için orijinal Mahle Behr komple termostat ünitesi.",
    specs: { "Açma Sıcaklığı": "97 °C", "Motor Kodu": "M274", "Sensör": "Dahil" },
    fitments: [
      { brand: "mercedes-benz", model: "c-serisi-w205", yearStart: 2014, yearEnd: 2021, engine: "C180 1.6 / C200 2.0" },
      { brand: "mercedes-benz", model: "e-serisi-w213", yearStart: 2016, yearEnd: 2023, engine: "E180 1.6 / E200 2.0" },
    ],
  },
  {
    sku: "UCL-8004",
    oem: "1842622",
    cross: "BM5G-8K218-AA, 1717053",
    name: "Ford Focus Mk3 / Mk4 & Kuga Radyatör Yedek Su Deposu + Kapak",
    category: "sogutma-klima",
    manufacturer: "Febi Bilstein",
    quality: "A+ Eşdeğer",
    price: 1380,
    stock: 18,
    shortDesc: "Yüksek basınca dayanıklı genleşme kabı ve basınçlı kapağı.",
    description: "Ford Focus ve Kuga araçlarda çatlama ve sızıntıya karşı dayanıklı, basınç ventilli kapağı dahil yedek su deposu.",
    specs: { "Kapak": "Dahil (1.4 Bar)", "Malzeme": "Isıya Dayanıklı Polimer" },
    fitments: [
      { brand: "ford", model: "focus", yearStart: 2012, yearEnd: 2024, engine: "1.0 EcoBoost / 1.5 TDCi / 1.6" },
      { brand: "ford", model: "kuga", yearStart: 2017, yearEnd: 2024, engine: "1.5 EcoBoost / EcoBlue" },
    ],
  },
  {
    sku: "UCL-8005",
    oem: "9810916980",
    cross: "1338F8, 9808647080",
    name: "Peugeot 3008 / 2008 & Opel Astra 1.5 BlueHDi Komple Termostat",
    category: "sogutma-klima",
    manufacturer: "Valeo",
    quality: "Orijinal OEM",
    price: 3950,
    stock: 12,
    shortDesc: "1.5 BlueHDi dizel motorlar için hararet müşürlü komple termostat gövdesi.",
    description: "Stellantis 1.5 BlueHDi motorlu Peugeot, Opel ve Citroën araçlara tam uyumlu orijinal Valeo termostat.",
    specs: { "Motor": "1.5 BlueHDi (DV5)", "İçerik": "Gövde + Conta + Müşür" },
    fitments: [
      { brand: "peugeot", model: "3008", yearStart: 2018, yearEnd: 2025, engine: "1.5 BlueHDi" },
      { brand: "peugeot", model: "2008", yearStart: 2019, yearEnd: 2026, engine: "1.5 BlueHDi" },
      { brand: "peugeot", model: "308", yearStart: 2018, yearEnd: 2026, engine: "1.5 BlueHDi" },
      { brand: "opel", model: "astra", yearStart: 2020, yearEnd: 2026, engine: "1.5 Dizel" },
      { brand: "citroen", model: "c5-aircross", yearStart: 2019, yearEnd: 2026, engine: "1.5 BlueHDi" },
    ],
  },
  {
    sku: "UCL-8006",
    oem: "16400-0T280",
    cross: "16400-37310",
    name: "Toyota Corolla (E170 / E210) Klima Radyatörü (Kondenser)",
    category: "sogutma-klima",
    manufacturer: "Denso",
    quality: "Orijinal OEM",
    price: 6750,
    stock: 6,
    shortDesc: "Kurutucu filtreli (drayerli) yüksek soğutma verimli Denso klima kondenseri.",
    description: "Toyota Corolla 1.6 VVT-i ve 1.8 Hybrid araçlar için fabrika tedarikçisi Denso marka klima radyatörü.",
    specs: { "Drayer": "Dahil", "Gaz Tipi": "R134a / R1234yf", "Menşei": "Japonya" },
    fitments: [
      { brand: "toyota", model: "corolla", yearStart: 2014, yearEnd: 2025, engine: "1.6 VVT-i / 1.8 Hybrid" },
      { brand: "toyota", model: "c-hr", yearStart: 2017, yearEnd: 2024, engine: "1.8 Hybrid" },
    ],
  },
];

const ALL_PARTS: SeedPartInput[] = [
  ...PART_SEED,
  ...EXTRA_PARTS,
  ...MASS_PARTS,
];

/** Tohumlanan toplam ürün sayısı (bootstrap kontrolü). */
export const SEED_PART_COUNT = ALL_PARTS.length;

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const ex = (column: string) => sql.raw(`excluded."${column}"`);

export async function seedDatabase() {
  console.log(
    `🚀 Üçel Oto kataloğu yükleniyor: ${ALL_BRANDS.length} marka, ${ALL_MODELS.length} model, ${ALL_PARTS.length} ürün...`
  );
  await ensureSearchInfrastructure();

  // 1) Markalar (toplu upsert)
  for (const batch of chunk(ALL_BRANDS, 100)) {
    await db
      .insert(vehicleBrands)
      .values(
        batch.map((b) => ({
          name: b.name,
          slug: b.slug,
          country: b.country,
          originRegion: b.originRegion,
          monogram: b.monogram,
          accentColor: b.accentColor,
          isPopular: b.isPopular,
          displayOrder: b.displayOrder,
        }))
      )
      .onConflictDoUpdate({
        target: vehicleBrands.slug,
        set: {
          name: ex("name"),
          country: ex("country"),
          originRegion: ex("origin_region"),
          monogram: ex("monogram"),
          accentColor: ex("accent_color"),
          isPopular: ex("is_popular"),
          displayOrder: ex("display_order"),
        },
      });
  }

  const brandRows = await db.select().from(vehicleBrands);
  const brandIdMap = new Map(brandRows.map((b) => [b.slug, b.id]));
  console.log(`✓ ${brandRows.length} araç markası hazır.`);

  // 2) Modeller (toplu upsert)
  const modelValues = ALL_MODELS.flatMap((m) => {
    const brandId = brandIdMap.get(m.brand);
    if (!brandId) return [];
    return [
      {
        brandId,
        name: m.name,
        slug: m.slug,
        chassisCode: m.chassisCode,
        yearStart: m.yearStart,
        yearEnd: m.yearEnd,
        engines: m.engines,
      },
    ];
  });

  for (const batch of chunk(modelValues, 200)) {
    await db
      .insert(vehicleModels)
      .values(batch)
      .onConflictDoUpdate({
        target: [vehicleModels.brandId, vehicleModels.slug],
        set: {
          name: ex("name"),
          chassisCode: ex("chassis_code"),
          yearStart: ex("year_start"),
          yearEnd: ex("year_end"),
          engines: ex("engines"),
        },
      });
  }

  const allModels = await db.select().from(vehicleModels);
  const modelIdMap = new Map(
    allModels.map((m) => [`${m.brandId}:${m.slug}`, m])
  );
  const modelsByBrand = new Map<number, typeof allModels>();
  for (const m of allModels) {
    // Sebring uses its own year/body/engine-specific part list, not the generic brand-wide fitments.
    if (m.brandId === brandIdMap.get("chrysler") && m.slug === "sebring") continue;
    const list = modelsByBrand.get(m.brandId) ?? [];
    list.push(m);
    modelsByBrand.set(m.brandId, list);
  }
  console.log(`✓ ${allModels.length} araç modeli hazır.`);

  // 3) Kategoriler (toplu upsert)
  for (const batch of chunk(CATEGORY_SEED, 50)) {
    await db
      .insert(categories)
      .values(
        batch.map((c) => ({
          name: c.name,
          shortName: c.shortName,
          slug: c.slug,
          description: c.description,
          imageUrl: c.imageUrl,
          iconName: c.iconName,
          displayOrder: c.displayOrder,
        }))
      )
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          name: ex("name"),
          shortName: ex("short_name"),
          description: ex("description"),
          imageUrl: ex("image_url"),
          iconName: ex("icon_name"),
          displayOrder: ex("display_order"),
        },
      });
  }

  const allCats = await db.select().from(categories);
  const catMap = new Map(allCats.map((c) => [c.slug, c]));
  console.log(`✓ ${allCats.length} yedek parça kategorisi hazır.`);

  // 4) Parçalar (toplu upsert)
  const brandNameBySlug = new Map(brandRows.map((b) => [b.slug, b.name]));
  const modelNameBySlug = new Map(
    allModels.map((m) => [`${m.brandId}:${m.slug}`, m.name])
  );

  const buildSearchText = (p: SeedPartInput, categoryName: string): string => {
    const chunks: string[] = [
      p.name,
      p.shortDesc,
      p.oem,
      normalizeOem(p.oem),
      p.cross ?? "",
      normalizeOem(p.cross ?? ""),
      p.sku,
      p.manufacturer,
      categoryName,
    ];
    for (const fit of p.fitments) {
      chunks.push(brandNameBySlug.get(fit.brand) ?? "");
      const bId = brandIdMap.get(fit.brand);
      if (!bId) continue;
      if (fit.model) {
        chunks.push(modelNameBySlug.get(`${bId}:${fit.model}`) ?? "");
      } else {
        for (const model of modelsByBrand.get(bId) ?? []) {
          chunks.push(model.name, model.chassisCode ?? "");
        }
      }
      chunks.push(fit.engine ?? "");
    }
    return chunks.filter(Boolean).join(" ");
  };

  const partValues = ALL_PARTS.flatMap((p) => {
    const cat = catMap.get(p.category);
    if (!cat) return [];
    const marketTry = marketPriceOf(p);
    const priceTry = ourPriceOf(marketTry);
    const imageUrl = p.image
      ? `/images/products/${p.image}.jpg`
      : resolveImage(p.name, p.category);
    const slug = `${slugifyTr(p.name)}-${p.sku.toLowerCase()}`;

    const value: typeof parts.$inferInsert = {
      sku: p.sku,
      oemNumber: p.oem,
      oemNormalized: normalizeOem(p.oem),
      crossRefOems: p.cross ?? "",
      name: p.name,
      slug,
      shortDesc: p.shortDesc,
      description: p.description,
      searchText: buildSearchText(p, cat.name),
      specsJson: p.specs,
      categoryId: cat.id,
      manufacturer: p.manufacturer,
      qualityType: p.quality,
      priceTry,
      compareAtPriceTry: marketTry,
      stockQty: p.stock,
      warrantyMonths: p.warranty ?? 24,
      imageUrl,
      isFeatured: Boolean(p.featured),
      isBestSeller: Boolean(p.bestSeller),
    };
    return [value];
  });

  const partIdBySku = new Map<string, number>();
  for (const batch of chunk(partValues, 250)) {
    const rows = await db
      .insert(parts)
      .values(batch)
      .onConflictDoUpdate({
        target: parts.sku,
        set: {
          oemNumber: ex("oem_number"),
          oemNormalized: ex("oem_normalized"),
          crossRefOems: ex("cross_ref_oems"),
          name: ex("name"),
          slug: ex("slug"),
          shortDesc: ex("short_desc"),
          description: ex("description"),
          searchText: ex("search_text"),
          specsJson: ex("specs_json"),
          categoryId: ex("category_id"),
          manufacturer: ex("manufacturer"),
          qualityType: ex("quality_type"),
          priceTry: ex("price_try"),
          compareAtPriceTry: ex("compare_at_price_try"),
          warrantyMonths: ex("warranty_months"),
          imageUrl: ex("image_url"),
          isFeatured: ex("is_featured"),
          isBestSeller: ex("is_best_seller"),
        },
      })
      .returning({ id: parts.id, sku: parts.sku });
    for (const r of rows) partIdBySku.set(r.sku, r.id);
  }
  console.log(`✓ ${partIdBySku.size} yedek parça (%20 piyasa altı) hazır.`);

  // 5) Uyumluluklar (toplu yeniden kurulum)
  const allPartIds = Array.from(partIdBySku.values());
  for (const ids of chunk(allPartIds, 1000)) {
    await db.delete(partFitments).where(inArray(partFitments.partId, ids));
  }

  const fitmentValues: Array<typeof partFitments.$inferInsert> = [];
  const seen = new Set<string>();

  for (const p of ALL_PARTS) {
    const partId = partIdBySku.get(p.sku);
    if (!partId) continue;

    for (const fit of p.fitments) {
      const brandId = brandIdMap.get(fit.brand);
      if (!brandId) continue;

      if (fit.model) {
        const model = modelIdMap.get(`${brandId}:${fit.model}`);
        if (!model) continue;
        const key = `${partId}:${model.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        fitmentValues.push({
          partId,
          brandId,
          modelId: model.id,
          yearStart: fit.yearStart,
          yearEnd: fit.yearEnd,
          engineSpec: fit.engine ?? "Tüm Motorlar",
        });
        continue;
      }

      // Model belirtilmemişse markanın tüm modelleri için uyumluluk kur.
      const brandModels = modelsByBrand.get(brandId) ?? [];
      for (const model of brandModels) {
        const key = `${partId}:${model.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        fitmentValues.push({
          partId,
          brandId,
          modelId: model.id,
          yearStart: Math.max(fit.yearStart, model.yearStart),
          yearEnd: Math.min(fit.yearEnd, model.yearEnd),
          engineSpec: fit.engine ?? "Tüm Motorlar",
        });
      }
    }
  }

  for (const batch of chunk(fitmentValues, 1000)) {
    await db.insert(partFitments).values(batch);
  }
  console.log(`✓ ${fitmentValues.length} araç uyumluluk kaydı hazır.`);

  // 6) Örnek talep / sipariş (yalnızca ilk kurulumda)
  const existingInq = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(inquiries);

  if ((existingInq[0]?.count ?? 0) === 0) {
    await db.insert(inquiries).values([
      {
        trackingCode: "UCL-2026-104820",
        inquiryType: "vin_lookup",
        customerName: "Ahmet Yılmaz",
        phone: "0532 410 22 33",
        brandName: "BMW",
        modelName: "3 Serisi (F30)",
        modelYear: "2016",
        vinNumber: "WBA8E31000K512345",
        partDescription:
          "Ön sağ ve sol fren diski + balata + ikaz fişi fiyat bilgisi rica ederim.",
        preferredContact: "whatsapp",
        status: "quoted",
        quotedPriceTry: 9450,
        adminNote:
          "Brembo ön disk takımı + balata + sensör stokta mevcut. Maslak mağazadan aynı gün teslim.",
      },
      {
        trackingCode: "UCL-2026-104821",
        inquiryType: "part_quote",
        customerName: "Elif Demir",
        phone: "0544 712 88 90",
        brandName: "Volkswagen",
        modelName: "Passat B8",
        modelYear: "2019",
        engineOrPlate: "1.6 TDI DSG",
        partDescription:
          "Triger seti ve devirdaim pompası orijinal Continental stok durumu nedir?",
        preferredContact: "phone",
        status: "pending",
      },
    ]);
    console.log("✓ Örnek parça talepleri eklendi.");
  }

  const existingOrd = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders);

  if ((existingOrd[0]?.count ?? 0) === 0) {
    const samplePart = await db
      .select()
      .from(parts)
      .where(eq(parts.sku, "UCL-1001"))
      .limit(1);
    const p = samplePart[0];
    if (p) {
      const [ord] = await db
        .insert(orders)
        .values({
          orderNumber: "SIP-2026-882410",
          customerName: "Murat Kaya",
          phone: "0535 600 14 25",
          city: "İstanbul",
          district: "Sarıyer / Maslak",
          address: "Maslak 1. Kısım Mağazadan Teslim",
          deliveryMethod: "store_pickup",
          paymentMethod: "store_payment",
          vehicleNote: "2017 BMW 320i ED F30",
          subtotalTry: p.priceTry,
          shippingTry: 0,
          totalTry: p.priceTry,
          status: "ready_pickup",
        })
        .returning({ id: orders.id });

      if (ord) {
        await db.insert(orderItems).values({
          orderId: ord.id,
          partId: p.id,
          partName: p.name,
          oemNumber: p.oemNumber,
          manufacturer: p.manufacturer,
          unitPriceTry: p.priceTry,
          quantity: 1,
          lineTotalTry: p.priceTry,
        });
      }
      console.log("✓ Örnek sipariş eklendi.");
    }
  }

  await installSebringCatalog();
  console.log(
    `✅ Tohumlama tamamlandı! ${ALL_PARTS.length} ürün / ${fitmentValues.length} uyumluluk.`
  );
}
