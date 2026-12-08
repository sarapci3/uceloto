/** Model-year applications, not a claim that a part number fits every Sebring.
 * FJ coupé and JX convertible, JR sedan and ST-22 coupé are separate applications.
 * JS convertible begins with model year 2008. OE numbers are confirmed by VIN.
 */
export const SEBRING_MODEL = {
  brand: "chrysler", slug: "sebring", name: "Sebring", chassisCode: "FJ / JX / JR / ST-22 / JS",
  yearStart: 1995, yearEnd: 2010,
  engines: ["2.0 16V", "2.4 16V", "2.5 V6", "2.7 V6", "3.0 V6", "3.5 V6", "2.0 CRD"],
};

type Application = readonly [chassis: string, body: string, from: number, to: number, engine: string];
const applications = {
  FJ: ["FJ", "Coupé", 1995, 2000, "Motor ve donanım şasi ile seçilir"],
  JX: ["JX", "Cabrio", 1996, 2000, "Motor ve donanım şasi ile seçilir"],
  JR: ["JR", "Sedan", 2001, 2006, "Motor ve donanım şasi ile seçilir"],
  JR24: ["JR", "Sedan", 2001, 2006, "2.4 16V benzinli"],
  JR27: ["JR", "Sedan", 2001, 2006, "2.7 V6 benzinli"],
  JRC: ["JR", "Cabrio", 2001, 2006, "Motor ve donanım şasi ile seçilir"],
  ST: ["ST-22", "Coupé", 2001, 2005, "Motor ve donanım şasi ile seçilir"],
  JS: ["JS", "Sedan", 2007, 2010, "Motor ve donanım şasi ile seçilir"],
  JS24: ["JS", "Sedan", 2007, 2010, "2.4 benzinli"],
  JS27: ["JS", "Sedan", 2007, 2010, "2.7 V6 benzinli"],
  JSD: ["JS", "Sedan", 2007, 2010, "2.0 CRD dizel (Avrupa)"],
  JSC: ["JS", "Cabrio", 2008, 2010, "Motor ve donanım şasi ile seçilir"],
} as const satisfies Record<string, Application>;
type AppKey = keyof typeof applications;

// Each reference is stable; adding a family does not renumber previous SKUs.
type Family = readonly [ref: string, title: string, category: string, image: string, listPrice: number,
  detail: string, applications: AppKey[]];
const families: Family[] = [
  ["OIL", "Yağ Filtresi", "filtre-bakim", "filtre-set", 650, "Motor bakımında kullanılan yağ filtresi; gövde ve bağlantı ölçüsü motor koduna göre seçilir.", ["JR24", "JR27", "JS24", "JS27", "JSD"]],
  ["AIR", "Motor Hava Filtresi", "filtre-bakim", "filtre-set", 850, "Hava kutusuna yerleşen filtre elemanı. Siparişte kutu şekli ile ölçüler karşılaştırılır.", ["FJ", "JX", "JR24", "JR27", "JS24", "JSD"]],
  ["CAB", "Kabin Polen Filtresi", "filtre-bakim", "filtre-set", 950, "Filtre yuvası bulunan donanımlarda kalorifer ve klima hava girişine takılan filtre.", ["JS", "JSC"]],
  ["FUEL", "Dizel Yakıt Filtresi", "filtre-bakim", "filtre-set", 1400, "2.0 CRD yakıt besleme hattı için mazot filtresi. Sensör bağlantısı eski parça ile karşılaştırılır.", ["JSD"]],
  ["SERVICE", "Yağ ve Hava Filtresi Bakım Seti", "filtre-bakim", "filtre-set", 1600, "İki parçalı bakım paketi: motor yağı filtresi ve hava filtresi. Motor yağı dahil değildir.", ["JR24", "JR27", "JS24", "JSD"]],
  ["PADF", "Ön Fren Balata Takımı", "fren-sistemi", "fren-set", 2200, "Ön aks için dört balata. Kaliper tipi ve balata profili sipariş öncesi kontrol edilir.", ["FJ", "JX", "JR", "ST", "JS", "JSC"]],
  ["PADR", "Arka Disk Fren Balata Takımı", "fren-sistemi", "fren-set", 1850, "Arka aksında disk fren bulunan araçlar içindir; kampanalı donanıma uygun değildir.", ["JR", "JS", "JSC"]],
  ["ROTF", "Ön Fren Diski Çifti", "fren-sistemi", "fren-disk", 5200, "Sağ ve sol için iki disk. Çap, kalınlık ve göbek ölçüsü fren donanımıyla eşleştirilir.", ["FJ", "JX", "JR", "ST", "JS"]],
  ["ROTR", "Arka Fren Diski Çifti", "fren-sistemi", "fren-disk", 4300, "Disk frenli arka aks için iki adet disk. El freni düzeni ve disk çapı teyit edilir.", ["JR", "JS"]],
  ["CAL", "Ön Sol Fren Kaliperi", "fren-sistemi", "fren-kaliper", 3650, "Sürücü tarafındaki ön kaliper gövdesi. Piston ve taşıyıcı ölçüsü seçime dahildir.", ["JR", "JS"]],
  ["HOSE", "Ön Sağ Fren Hortumu", "direksiyon-fren", "fren-set", 950, "Kalipere giden esnek hortum. Uç bağlantıları ve boyu donanıma göre seçilir.", ["JR", "JS"]],
  ["MOUNT", "Sağ Motor Takozu", "motor-ici", "motor-set", 3950, "Motorun sağ taşıyıcı kulağı; benzinli ve dizel seçenekleri ayrı referanslarla listelenmiştir.", ["JR24", "JR27", "JS24", "JSD"]],
  ["TMOUNT", "Şanzıman Takozu", "motor-ici", "motor-set", 3500, "Şanzıman gövdesini taşıyan bağlantı takozu. Vites kutusu kodu ile seçim yapılır.", ["JR24", "JS24", "JSD"]],
  ["CRANK", "Krank Mili", "motor-ici", "motor-set", 23500, "Motor revizyonu için krank mili. Motor kodu ve yatak ölçüleri teyit edilerek tedarik edilir.", ["JR24", "JR27", "JS24"]],
  ["PISTON", "Piston ve Pim Takımı", "motor-ici", "motor-set", 8150, "Dört silindirli motor için piston takımı. Standart veya rektifiye ölçüsü siparişte belirtilmelidir.", ["JR24", "JS24"]],
  ["RINGS", "Piston Segman Takımı", "motor-ici", "motor-set", 2850, "Motor takımına ait kompresyon ve yağ segmanları. Silindir çapı ile piston kanalı ölçüsü eşleştirilir.", ["JR24", "JR27", "JS24"]],
  ["BIGEND", "Biyel Kol Yatağı Takımı", "motor-ici", "motor-set", 2450, "Biyel büyük uçları için yatak takımı. Krank muylu ölçüsüne göre hazırlanır.", ["JR24", "JR27", "JS24"]],
  ["COVER", "Supap Kapağı Contası", "motor-ici", "motor-set", 1100, "Külbütör kapağı çevresindeki sızdırmazlık contası. V6 motorlarda silindir sırası ayrıca teyit edilir.", ["JR24", "JR27", "JS24", "JS27"]],
  ["TCHAIN", "Eksantrik Zincir ve Gergi Seti", "motor-turbo", "triger", 8900, "Zamanlama zinciri ve gergi takımı. Motor koduna ait zincir düzeniyle eşleştirilir.", ["JR27", "JS24", "JS27"]],
  ["TBELT", "Triger Kayışı ve Rulman Seti", "motor-turbo", "triger", 5200, "Triger kayışı, gergi ve kılavuz rulmanlarından oluşur. Devirdaim pompası ayrı listelenir.", ["JR24", "JSD"]],
  ["BELT", "Aksesuar Kayışı", "motor-turbo", "triger", 1150, "Alternatör ve yardımcı ekipman tahrik kayışı; kanal sayısı ile kayış boyu karşılaştırılır.", ["JR24", "JR27", "JS24", "JSD"]],
  ["STRUTL", "Ön Sol Amortisör", "suspansiyon-on-takim", "amortisor", 4300, "Ön sol süspansiyon amortisörü, adet fiyatıdır. Yay ve üst takoz ayrıca seçilir.", ["JX", "JR", "ST", "JS", "JSC"]],
  ["STRUTR", "Ön Sağ Amortisör", "suspansiyon-on-takim", "amortisor-r", 4300, "Ön sağ süspansiyon amortisörü, adet fiyatıdır. Bağlantı kulakları kasa tipine göre değişir.", ["JX", "JR", "ST", "JS", "JSC"]],
  ["ARML", "Ön Alt Sol Salıncak", "suspansiyon-on-takim", "salincak", 3700, "Ön sol alt kontrol kolu. Burç ve rotil düzeni sökülen parçaya göre teyit edilir.", ["FJ", "JR", "JS"]],
  ["ARMR", "Ön Alt Sağ Salıncak", "suspansiyon-on-takim", "salincak-r", 3700, "Ön sağ alt kontrol kolu. Dingil ve bağlantı tipi şasi bilgisiyle eşleştirilir.", ["FJ", "JR", "JS"]],
  ["LINK", "Viraj Demiri Askı Rotu Çifti", "suspansiyon-on-takim", "suspansiyon-set", 1500, "Ön viraj denge çubuğu için sağ ve sol Z-rot takımı.", ["JR", "JRC", "JS", "JSC"]],
  ["TIEROD", "Dış Rot Başı", "direksiyon-fren", "suspansiyon-set", 1050, "Ön direksiyon bağlantısındaki dış rot başı. Taraf ve diş ölçüsü siparişte seçilir.", ["JR", "ST", "JS"]],
  ["HUB", "Ön Porya Rulman Grubu", "suspansiyon-on-takim", "suspansiyon-set", 4800, "Tekerlek göbeği ve rulman grubu. ABS okuyucusu ile aks diş sayısı kontrol edilir.", ["JR", "JS"]],
  ["THERM", "Soğutma Suyu Termostatı", "sogutma-klima", "sogutma-set", 1450, "Açma sıcaklığı ve gövde bağlantıları motor standardına göre seçilen termostat.", ["JR24", "JR27", "JS24", "JSD"]],
  ["PUMP", "Devirdaim Pompası ve Contası", "sogutma-klima", "sogutma-set", 3750, "Motor soğutma suyu pompası ve sızdırmazlık contası. Tahrik düzenine göre tedarik edilir.", ["JR24", "JR27", "JS24", "JS27", "JSD"]],
  ["RAD", "Motor Su Radyatörü", "sogutma-klima", "sogutma-set", 6350, "Soğutma radyatörü; petek ölçüsü, hortum çıkışları ve şanzıman soğutucu bağlantıları teyit edilir.", ["JX", "JR", "JS"]],
  ["TANK", "Genleşme Kabı", "sogutma-klima", "sogutma-set", 1550, "Soğutma sıvısı deposu. Basınç kapağı ve hortum yuvaları kasa tipine göre değişir.", ["JR", "JS"]],
  ["COND", "Klima Kondenseri", "sogutma-klima", "sogutma-set", 4750, "Ön klima radyatörü. Boru girişleri ve kurutucu tipi klima tesisatıyla karşılaştırılır.", ["JR", "JS", "JSC"]],
  ["COIL", "Ateşleme Bobini", "elektrik-sensor", "bobin", 1650, "Benzinli motor için bobin ünitesi. Soket, montaj ve bobin tipi motor koduna göre seçilir.", ["JR24", "JR27", "JS24", "JS27"]],
  ["PLUG", "Ateşleme Buji Takımı", "elektrik-sensor", "elektrik-set", 1500, "Benzinli motor için takım; dört veya altı silindire göre doğru sayıda buji hazırlanır.", ["JR24", "JR27", "JS24", "JS27"]],
  ["CKP", "Krank Konum Sensörü", "elektrik-sensor", "elektrik-set", 1800, "Krank devrini ve konumunu okuyan sensör. Kablo ve konnektör tipi teyit edilir.", ["JR24", "JR27", "JS24", "JSD"]],
  ["ALT", "Şarj Dinamosu", "elektrik-sensor", "alternator", 7750, "Alternatör; gereken amper değeri, kasnak ve elektrik soketi mevcut üniteyle eşleştirilir.", ["JR24", "JR27", "JS24", "JSD"]],
  ["ABS", "Ön ABS Hız Sensörü", "elektrik-sensor", "elektrik-set", 1250, "Tekerlek hız bilgisi için ön aks sensörü. Sağ/sol taraf ve kablo boyu teyit edilir.", ["JR", "JS"]],
  ["TRANSF", "Otomatik Şanzıman Filtresi ve Karter Contası", "sanziman-aktarma", "filtre-set", 2450, "Otomatik kutu bakımı için filtre ve conta seti. Uygun set şanzıman kodu ile belirlenir.", ["JR24", "JR27", "JS24", "JS27"]],
  ["CVBOOT", "Dış Aks Körüğü ve Kelepçe Seti", "sanziman-aktarma", "suspansiyon-set", 1150, "Dış mafsal için körük, kelepçeler ve gres. Mil ve mafsal ağız çapları karşılaştırılır.", ["JR", "ST", "JS"]],
  ["INTAKE", "Emme Manifoldu Conta Takımı", "motor-ici", "motor-set", 1350, "Silindir kapağı ile emme manifoldu arasındaki conta takımı; motor varyantına özel seçilir.", ["JR24", "JR27", "JS24"]],
  ["LAMBDA", "Katalizör Öncesi Oksijen Sensörü", "egzoz-emisyon", "elektrik-set", 2600, "Benzinli motor için ön lambda sensörü. V6 motorda banka numarası teyit edilir.", ["JR24", "JR27", "JS24"]],
  ["EGR", "Egzoz Gazı Devridaim Valfi", "egzoz-emisyon", "motor-set", 5850, "2.0 CRD dizel motor için EGR valfi. Kumanda ve bağlantı flanşları eski üniteyle karşılaştırılır.", ["JSD"]],
  ["LAMPL", "Sol Ön Far Grubu", "aydinlatma-far", "far", 7600, "Sol taraf far gövdesi. ABD ve Avrupa ışık düzeni, makyaj yılı ve soket seçimi önemlidir.", ["JR", "JS"]],
  ["LAMPR", "Sağ Ön Far Grubu", "aydinlatma-far", "far-r", 7600, "Sağ taraf far gövdesi. Farın üretim yılı, reflektör ve elektrik bağlantıları karşılaştırılır.", ["JR", "JS"]],
  ["MIRL", "Elektrikli Sol Yan Ayna", "kaporta-dis-aksam", "ayna-l", 4200, "Sol ayna tertibatı. Isıtma, soket pin sayısı ve gövde rengi siparişte teyit edilir.", ["JX", "JR", "JRC", "JS", "JSC"]],
  ["MIRR", "Elektrikli Sağ Yan Ayna", "kaporta-dis-aksam", "ayna", 4200, "Sağ ayna tertibatı. Sedan ve cabrio bağlantı tabanları ayrı seçeneklerdir.", ["JX", "JR", "JRC", "JS", "JSC"]],
  ["GRILLE", "Ön Panjur", "kaporta-dis-aksam", "panjur", 3650, "Ön tampon üst panjuru. Makyaj yılı ve kaplama seçimi fotoğrafla teyit edilir.", ["JR", "JS"]],
  ["WINDOW", "Ön Sol Cam Kaldırma Mekanizması", "ic-donanim", "kaporta-set", 3350, "Cam krikosu ve kızak tertibatı; motorlu veya motorsuz seçenek gövde tipine göre hazırlanır.", ["JX", "JR", "JRC", "JS", "JSC"]],
  ["TOP", "Cabrio Tavan Hidrolik Pompası", "kaporta-dis-aksam", "motor-set", 11450, "Açılır tavan mekanizması için hidrolik pompa. Tavan tipi ve modül referansı siparişte gereklidir.", ["JX", "JRC", "JSC"]],
  ["SEAL", "Cabrio Ön Tavan Fitili", "kaporta-dis-aksam", "kaporta-set", 3400, "Ön cam çerçevesi ile tavan arasındaki fitil. Tavan tipi ve profil kesiti ile seçim yapılır.", ["JX", "JRC", "JSC"]],
  ["WIPER", "Ön Cam Silecek Çifti", "sarf-bakim", "kaporta-set", 1000, "Sürücü ve yolcu tarafı için iki silecek. Kol bağlantısı ve uzunluklar araca göre seçilir.", ["FJ", "JX", "JR", "ST", "JS", "JSC"]],
];

export const SEBRING_PARTS = families.flatMap(([ref, title, category, image, listPrice, detail, applicable]) => applicable.map(key => {
  const [chassis, body, from, to, engine] = applications[key];
  const application = `${chassis} ${body}${engine.startsWith("Motor") ? "" : ` · ${engine}`}`;
  return { sku: `UCL-SBR-${key}-${ref}`, name: `Chrysler Sebring ${title} — ${application}`,
    chassis, body, from, to, engine, detail, category, image, listPrice,
    featured: ["JR24-SERVICE", "JS-ROTF", "JR27-MOUNT", "JS24-PUMP", "JRC-MIRL", "JSD-TBELT", "JS-STRUTR", "JR27-COIL"].includes(`${key}-${ref}`) };
}));
