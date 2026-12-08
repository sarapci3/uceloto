/**
 * Üçel Oto — 10.000+ ürünlük geniş katalog üreticisi.
 *
 * 90+ araç markasının her biri için motor iç parçalarından (krank, piston,
 * segman, biyel, supap, motor takozu) şanzımana, egzoz/emisyona, lastik/
 * janta, sarf malzemesine ve iç donanıma kadar tüm parça grupları üretilir.
 * Her ürünün uyumluluğu markanın tüm modellerine bağlanır; model arayan
 * kullanıcı fitment kaydı üzerinden ilgili ürünü bulur.
 */

import { ALL_GENERATION_BRANDS } from "./vehicle-expansion";
import {
  DISCOUNT_RATE,
  FAMILIES,
  resolveImage,
  type Family,
  type SeedPartInput,
} from "./catalog-products";

interface MassFamily extends Family {
  key: string;
  engine?: string;
  sides?: boolean;
  image?: string;
}

function f(
  key: string,
  title: string,
  category: string,
  sku: string,
  code: string,
  base: number,
  manu: string[],
  quality: "Orijinal OEM" | "A+ Eşdeğer" | "Performans",
  blurb: string,
  desc: string,
  specs: Record<string, string>,
  extra: Partial<Pick<MassFamily, "engine" | "sides" | "warranty" | "best" | "image">> = {}
): MassFamily {
  return {
    key,
    title,
    category,
    sku,
    code,
    base,
    manu,
    quality,
    blurb,
    desc,
    specs,
    ...extra,
  };
}

const EXTRA_FAMILIES: MassFamily[] = [
  // MOTOR İÇİ & TAKIM
  f("motorTakozu", "Motor Takozu (Sağ/Sol/Ön)", "motor-ici", "MTR", "110", 1650, ["Sachs", "Corteco", "Febi Bilstein", "Lemförder"], "Orijinal OEM", "titreşimi kesen hidrolik motor takozu.", "Motoru şasiye bağlayan, araç içi titreşimi ve sesi azaltan hidrolik/lastik takozdur. Sağ/sol seçimi montaj sonrası yapılmalıdır.", { Tip: "Hidrolik / Lastik", Konum: "Motor / Şanzıman" }, { best: true }),
  f("sanzimanTakozu", "Şanzıman Takozu", "motor-ici", "MTR", "111", 1450, ["Sachs", "Corteco", "Febi Bilstein"], "A+ Eşdeğer", "vites geçişindeki vuruntuyu gideren şanzıman takozu.", "Şanzıman grubunu şasiye bağlayan takozdur; aşınmış takozlar vites geçişinde vuruntu yapar.", { Konum: "Şanzıman Bağlantı" }),
  f("piston", "Piston + Segman Seti (4 Silindir)", "motor-ici", "MTR", "102", 6800, ["Mahle", "Kolbenschmidt", "Federal Mogul", "Glyco"], "Orijinal OEM", "forged/aluminyum piston ve segmanlardan oluşan 4'lü silindir seti.", "Motor yenilemede kullanılan piston, segman ve piston pimleri bir aradadır. Motor koduna göre ölçü seçimi şasi ile teyit edilir.", { İçerik: "4 Piston + Segman + Pim", Malzeme: "Alüminyum Alaşım" }, { warranty: 12 }),
  f("segman", "Segman Seti", "motor-ici", "MTR", "103", 2250, ["Mahle", "Kolbenschmidt", "Federal Mogul"], "Orijinal OEM", "kompresyon kaçağını gideren segman takımı.", "Sıkıştırma ve yağ segmanlarından oluşan settir. Aşınma, kompresyon düşüklüğü ve yağ eksiltmede kullanılır.", { İçerik: "Üst + Orta + Yağ Segmanı" }),
  f("krank", "Krank Mili", "motor-ici", "MTR", "104", 16500, ["Mahle", "Kolbenschmidt", "Federal Mogul"], "Orijinal OEM", "taşlanmış ve balanslı krank mili.", "Motorun kalbi olan krank mili; yatak ölçülerine göre taşlanmış, balanslı ve manyetik parçacık kontrolünden geçmiştir.", { İşlem: "Taşlanmış / Balanslı", "Yatak Ölçüsü": "Standart / 0.25 / 0.50" }, { warranty: 12 }),
  f("biyel", "Biyel Kolu Takımı", "motor-ici", "MTR", "105", 4200, ["Mahle", "Kolbenschmidt", "Federal Mogul"], "Orijinal OEM", "piston bağlantısını sağlayan biyel kolu takımı.", "Biyel, burç ve somun/civatasıyla birlikte gelir. Darp almış motorların yenilenmesinde kullanılır.", { İçerik: "Biyel + Burç + Cıvata" }),
  f("krankYatagi", "Krank Yatağı / Yatak Takımı", "motor-ici", "MTR", "106", 2850, ["Glyco", "Federal Mogul", "Mahle"], "Orijinal OEM", "krank mili ana yatak takım takımı.", "Üst ve alt yataklardan oluşan standart ölçü takım; krank taşlamasıyla birlikte kullanılır.", { Ölçü: "Standart", İçerik: "Üst + Alt Yatak Seti" }),
  f("supap", "Supap + Kılavuz + Keçe Seti", "motor-ici", "MTR", "107", 4850, ["TRW", "Mahle", "Federal Mogul"], "Orijinal OEM", "supap, kılavuz ve supap keçelerinden oluşan set.", "Silindir kapağı yenilemesinde kullanılan supap, kılavuz, supap keçesi ve yay takımıdır.", { İçerik: "Supap + Kılavuz + Keçe + Yay" }),
  f("eksantrik", "Eksantrik Mili", "motor-ici", "MTR", "108", 7900, ["Mahle", "INA", "Orijinal OEM"], "Orijinal OEM", "supap zamanlamasını yöneten eksantrik mili.", "Aşınmış eksantrik mili; rölanti düzensizliği ve performans kaybını giderir. Yüzey sertliği korunmuştur.", { Malzeme: "Dökme / Dövme Çelik" }, { warranty: 12 }),
  f("contaTakim", "Komple Motor Conta Takımı", "motor-ici", "MTR", "109", 3950, ["Elring", "Victor Reinz", "Ajusa", "Payen"], "Orijinal OEM", "külbütör, karter ve manifold contalarını içeren tamir takımı.", "Motor revizyonunda kullanılan tüm contalar, simerler ve O-ringler tek sette toplanmıştır.", { İçerik: "Külbütör + Karter + Manifold + Simer" }),
  f("zincir", "Triger Zinciri + Gergi Seti", "motor-ici", "MTR", "112", 6900, ["INA", "Iwis", "SKF", "Febi Bilstein"], "Orijinal OEM", "zincir, zincir gergisi ve kızak takımı.", "Triger zinciri uzaması ve rölanti sesini gideren komple zincir takım setidir.", { İçerik: "Zincir + Gergi + Kızak + Dişli" }),
  f("yagPompasi", "Yağ Pompası", "motor-ici", "MTR", "113", 4650, ["INA", "Mahle", "Febi Bilstein", "Orijinal OEM"], "Orijinal OEM", "motor yağ basıncını sağlayan yağ pompası.", "Düşük yağ basıncı ve motor içi seslenmeye karşı yenilenen, rotor ve gövde içeren yağ pompasıdır.", { Tip: "Rotorlu / Dişlili" }),
  f("karter", "Motor Karteri (Alt Yağ Muhafazası)", "motor-ici", "MTR", "114", 5400, ["Orijinal OEM", "TYC", "Van Wezel"], "A+ Eşdeğer", "darbe ve yağ kaçağına karşı komple alt karter.", "Alüminyum veya sac alt karter; conta ve tahliye tapası ile birlikte kullanılabilir.", { Malzeme: "Alüminyum / Sac" }),
  f("supapKapagi", "Külbütör / Supap Kapağı", "motor-ici", "MTR", "115", 4300, ["Elring", "Victor Reinz", "Orijinal OEM"], "Orijinal OEM", "alüminyum/plastik supap kapağı ve contası.", "Yağ kaçağı yapan üst kapak için birebir montajlı kapak; havalandırma valfi dahildir.", { Malzeme: "Alüminyum / Polimer" }),
  f("volan", "Volan (Manuel & Otomatik)", "motor-ici", "MTR", "116", 9800, ["LuK", "Sachs", "Valeo"], "Orijinal OEM", "çift kütleli/tek kütleli volan.", "Çift kütleli volanlar tork titreşimini sönümler; debriyajla birlikte değişim önerilir.", { Tip: "Çift Kütleli / Tek Kütleli" }, { warranty: 12 }),
  f("keceSeti", "Motor Keçe & Simer Takımı", "motor-ici", "MTR", "117", 1150, ["Elring", "Victor Reinz", "Corteco"], "Orijinal OEM", "ön/arka kapak simerleri ve keçe takımı.", "Yağ kaçağını kesen simer ve keçeler bir aradadır. Motor revizyonunda tamamlayıcı settir.", { İçerik: "Ön + Arka Simer + Keçeler" }),
  f("yakitPompasi", "Yakıt Pompası / Enjektör", "motor-ici", "MTR", "118", 5900, ["Bosch", "Delphi", "Denso", "Siemens"], "Orijinal OEM", "yüksek basınçlı yakıt pompası veya enjektör.", "Yakıt basıncı düşüklüğü ve tekleme sorunlarına karşı orijinal kalite parça. Motor koduna göre seçilir.", { Tip: "Common Rail / Benzinli" }, { warranty: 12 }),

  // ŞANZIMAN & AKTARMA
  f("aksTakim", "Aks Takımı (Komple)", "sanziman-aktarma", "SNZ", "201", 4300, ["GKN", "SKF", "Febi Bilstein", "Ruville"], "Orijinal OEM", "komple aks takım, iç ve dış kafalar dahil.", "Tekerleğe tork ileten komple aks takımıdır. Körükleri ve bijonları ile birlikte gelir.", { İçerik: "İç Kafa + Dış Kafa + Aks" }, { sides: true }),
  f("aksKafa", "Aks Kafası / Aks Körüğü", "sanziman-aktarma", "SNZ", "202", 1450, ["GKN", "SKF", "Febi Bilstein", "Ruville"], "A+ Eşdeğer", "dış aks kafası veya körük takımı.", "Virajlarda 'takır takır' ses yapan dış aks kafası veya yırtık aks körüğü için kullanılır.", { Tip: "Dış Kafa / Körük Takımı" }, { sides: true }),
  f("saft", "Şaft / Aktarma Mili", "sanziman-aktarma", "SNZ", "203", 3950, ["GKN", "SKF", "Orijinal OEM"], "Orijinal OEM", "4x4 ve arkadan itişli araçlar için aktarma mili.", "Dört tekerlekten çekişli araçlarda gücü aktaran, balanslı aktarma milidir.", { Tip: "4x4 / RWD Aktarma Mili" }),
  f("diferansiyel", "Diferansiyel (Kilitli / Açık)", "sanziman-aktarma", "SNZ", "204", 12500, ["Orijinal OEM", "GKN"], "Orijinal OEM", "aks içi tork dağılımı sağlayan diferansiyel.", "Aşınmış veya ses yapan diferansiyel için komple ünite; yağlama ve ayar kontrolüyle değiştirilir.", { Tip: "Açık / LSD / Kilitli" }, { warranty: 12 }),
  f("mekatronik", "Kavrama Mekatronik / Şanzıman Beyni", "sanziman-aktarma", "SNZ", "205", 18500, ["Bosch", "Continental", "Orijinal OEM"], "Orijinal OEM", "otomatik/çift kavrama şanzıman kontrol ünitesi.", "Vites geçişi, kavrama ve basınç kontrolünü yöneten mekatronik ünitedir. Adaptasyon gerekir.", { Tip: "DSG / EDC / CVT" }, { warranty: 12 }),
  f("torkKonvertoru", "Tork Konvertörü", "sanziman-aktarma", "SNZ", "206", 14500, ["Orijinal OEM", "LuK", "Sachs"], "Orijinal OEM", "otomatik şanzıman tork konvertörü.", "Otomatik şanzımanlarda motor ile şanzıman arasında güç aktarımı yapar.", { Tip: "AT Konvertör" }, { warranty: 12 }),
  f("vitesKutusu", "Manuel Şanzıman (Vites Kutusu)", "sanziman-aktarma", "SNZ", "207", 28000, ["Orijinal OEM"], "Orijinal OEM", "5/6 ileri manuel şanzıman.", "Motor koduna ve vites oranına göre şasi ile teyit edilerek gönderilen manuel şanzıman.", { Tip: "5 / 6 İleri Manuel" }, { warranty: 12 }),
  f("kavramaBalata", "Kavrama Balatası / Disk Seti", "sanziman-aktarma", "SNZ", "208", 4600, ["LuK", "Sachs", "Valeo", "Exedy"], "Orijinal OEM", "kavrama diski ve baskı içeren aktarma seti.", "Çift kütleli volanla uyumlu, titreme ve kaçırma sorununu gideren set.", { İçerik: "Baskı + Balata" }),
  f("vitesKol", "Vites Kolu / Selektör", "sanziman-aktarma", "SNZ", "209", 1750, ["Orijinal OEM", "Febi Bilstein"], "A+ Eşdeğer", "vites seçim mekanizması ve selektör.", "Vites geçiş zorluğu ve boşluk yapan selektör mekanizmasının yenisidir.", { Tip: "Selektör / Vites Kolu" }),

  // EGZOZ & EMİSYON
  f("katalitik", "Katalitik Konvertör", "egzoz-emisyon", "EGZ", "301", 8900, ["Bosal", "Walker", "Magneti Marelli", "Orijinal OEM"], "Orijinal OEM", "emisyonu düşüren katalitik konvertör.", "Egzoz gazındaki zararlı emisyonları azaltır. Euro normuna göre seçilmelidir.", { Norm: "Euro 5 / 6", Tip: "Katalitik" }, { warranty: 12 }),
  f("dpf", "Dizel Partikül Filtresi (DPF / FAP)", "egzoz-emisyon", "EGZ", "302", 14500, ["Bosal", "Walker", "Orijinal OEM"], "Orijinal OEM", "kurum filtresini yenileyen DPF ünitesi.", "DPF tıkanıklığı ve motor arıza lambasına karşı orijinal filtre. Kodlama gerekebilir.", { Tip: "DPF / FAP", "Fark Basınç": "Sensör Uyumlu" }, { warranty: 12 }),
  f("egr", "EGR Valfi", "egzoz-emisyon", "EGZ", "303", 4600, ["Bosch", "Pierburg", "Delphi", "Magneti Marelli"], "Orijinal OEM", "egzoz gazı resirkülasyon valfi.", "EGR arızası kaynaklı tekleme, çekiş düşüklüğü ve dumanı giderir.", { Tip: "Elektrikli / Vakumlu" }, { warranty: 12 }),
  f("manifold", "Egzoz Manifoldu", "egzoz-emisyon", "EGZ", "304", 4200, ["Orijinal OEM", "Bosal", "Walker"], "A+ Eşdeğer", "motor egzoz çıkış manifoldu.", "Çatlak ve egzoz kaçağı yapan manifoldun yenisidir; conta ve somunları ile monte edilir.", { Malzeme: "Döküm / Çelik" }),
  f("arkaEgzoz", "Arka Susturucu / Egzoz Borusu", "egzoz-emisyon", "EGZ", "305", 5400, ["Bosal", "Walker", "Ernst", "Orijinal OEM"], "A+ Eşdeğer", "arka egzoz susturucusu ve boru seti.", "Egzoz sesini ve arka basıncı düzenleyen susturucudur. Bijonlu veya kaynaklı montaj seçenekleri.", { Konum: "Arka Aks" }),
  f("ortaEgzoz", "Orta Egzoz / Rezonatör", "egzoz-emisyon", "EGZ", "306", 3900, ["Bosal", "Walker", "Ernst"], "A+ Eşdeğer", "orta egzoz rezonatörü ve boru.", "Egzoz uğultusunu ve titreşimini azaltır. Keçeler ve bijonlarla birlikte monte edilir.", { Konum: "Orta Hat" }),
  f("egzozFleks", "Egzoz Körüğü / Fleks", "egzoz-emisyon", "EGZ", "307", 1250, ["Bosal", "Walker", "Febi Bilstein"], "A+ Eşdeğer", "titreşim alan egzoz körüğü.", "Motor hareketini egzoz hattından izole eder; egzoz kaçağı ve titreşimi giderir.", { Tip: "Örgülü / Paslanmaz" }),
  f("egzozSensör", "Egzoz Sıcaklık / Basınç Sensörü", "egzoz-emisyon", "EGZ", "308", 1850, ["Bosch", "Denso", "Delphi"], "Orijinal OEM", "DPF ve EGR kontrol sensörü.", "Egzoz sıcaklığı veya fark basıncını ölçer; hatalı sensör rejenerasyon sorunlarına yol açar.", { Tip: "Sıcaklık / Fark Basınç" }),

  // DİREKSİYON & FREN HİDROLİK
  f("kremayer", "Direksiyon Kremayeri", "direksiyon-fren", "DIR", "401", 11500, ["TRW", "ZF", "Lemförder", "Orijinal OEM"], "Orijinal OEM", "komple hidrolik/elektrikli kremayer.", "Boşluk ve direksiyon sesi yapan kremayer; hidrolik/elektrikli tip şasi ile seçilir.", { Tip: "Hidrolik / EPS" }, { warranty: 12 }),
  f("direksiyonKutusu", "Direksiyon Kutusu / Pompası", "direksiyon-fren", "DIR", "402", 6900, ["ZF", "TRW", "Febi Bilstein"], "Orijinal OEM", "hidrolik direksiyon pompası.", "Direksiyonda ağırlık ve ses yapan hidrolik pompanın yenisidir. Kayış kontrolü önerilir.", { Tip: "Hidrolik Pompa" }, { warranty: 12 }),
  f("direksiyonMili", "Direksiyon Mili / Körüğü", "direksiyon-fren", "DIR", "403", 3200, ["Lemförder", "TRW", "Febi Bilstein"], "A+ Eşdeğer", "direksiyon mil körüğü ve mafsalı.", "Direksiyon dönüşündeki tıkırtı ve boşluğu giderir; kremayer koruması sağlar.", { Tip: "Mil Mafsalı / Körük" }),
  f("anaMerkez", "Fren Ana Merkezi", "direksiyon-fren", "DIR", "404", 4800, ["TRW", "ATE", "Bosch", "Orijinal OEM"], "Orijinal OEM", "hidrolik fren basıncını oluşturan ana merkez.", "Fren pedalında uzama ve kaçak yapan ana merkez; conta ve piston takımıyla birlikte gelir.", { İçerik: "Ana Merkez + Conta" }, { warranty: 12 }),
  f("servo", "Fren Servosu (Vakum / Hidro)", "direksiyon-fren", "DIR", "405", 6200, ["TRW", "Bosch", "ATE"], "Orijinal OEM", "fren pedalını hafifleten servo.", "Fren pedalında sertlik ve uzun fren mesafesi yapan servonun komple yenisidir.", { Tip: "Vakum / Hidrovak" }, { warranty: 12 }),
  f("frenHortum", "Fren Hortumu & Boru Takımı", "direksiyon-fren", "DIR", "406", 1750, ["TRW", "ATE", "Bosch", "Febi Bilstein"], "A+ Eşdeğer", "çelik örgülü fren hortumu ve boruları.", "Yıpranmış esnek hortumların yenilenmesinde kullanılır; fren sıvısı kaçağını önler.", { Tip: "Çelik Örgülü / Kauçuk" }),
  f("elFreni", "El Freni Mekanizması / Kaliperi", "direksiyon-fren", "DIR", "407", 3400, ["TRW", "ATE", "Bosch", "Febi"], "Orijinal OEM", "el freni kolu veya arka kaliper mekanizması.", "El freni boşluğu ve tutmama sorununu giderir; EPB motorlu veya mekanik seçilebilir.", { Tip: "Mekanik / EPB" }),

  // LASTİK & JANT
  f("alasimJant", "Alaşım Jant (17-19 inç)", "lastik-jant", "LJT", "501", 5600, ["Rial", "Dotz", "AEZ", "Borbet", "Orijinal OEM"], "Performans", "hafif alaşım jant.", "Araç modeline uygun bijon aralığı ve ET değerleriyle üretilir. Adet fiyatıdır.", { Ölçü: "17 / 18 / 19 inç", Malzeme: "Alüminyum Alaşım" }),
  f("celikJant", "Çelik Jant (Kışlık)", "lastik-jant", "LJT", "502", 2100, ["Magnetto", "KFZ", "Orijinal OEM"], "A+ Eşdeğer", "kış lastiği için dayanıklı çelik jant.", "Kış şartlarına dayanıklı, bijon aralığı araca uygun çelik jant. Adet fiyatıdır.", { Ölçü: "15 / 16 / 17 inç", Malzeme: "Çelik" }),
  f("bijon", "Bijon / Bijon Somunu Seti", "lastik-jant", "LJT", "503", 850, ["Febi Bilstein", "Meyle", "Orijinal OEM"], "A+ Eşdeğer", "tekerlek bijonları ve somunları.", "Diş yapısı ve boyuna uygun bijon seti; jant değişimi ve aşınmış somunlar için kullanılır.", { İçerik: "Bijon + Somun Seti" }),
  f("tpms", "TPMS Lastik Basınç Sensörü", "lastik-jant", "LJT", "504", 1650, ["Huf", "Schrader", "Continental", "Bosch"], "Orijinal OEM", "lastik içi basınç sensörü.", "Lastik basınç uyarı lambasını giderir; jant içine monte edilir, kodlama gerektirir.", { Frekans: "433 MHz / 315 MHz" }),
  f("yazLastigi", "Yazlık Lastik", "lastik-jant", "LJT", "505", 3900, ["Michelin", "Continental", "Goodyear", "Bridgestone", "Lassa", "Pirelli"], "A+ Eşdeğer", "düşük yuvarlanma dirençli yaz lastiği.", "Ebat şasi/araç bilgisine göre seçilir. Adet fiyatıdır; balans ve montaj mağazada yapılır.", { Mevsim: "Yaz", "Hız Endeksi": "V / W / Y" }),
  f("kisLastigi", "Kış Lastiği", "lastik-jant", "LJT", "506", 4350, ["Michelin", "Continental", "Goodyear", "Bridgestone", "Lassa", "Pirelli"], "A+ Eşdeğer", "kar ve buzda güçlü kavrama sağlayan kış lastiği.", "3PMSF kış performanslı, ebat araca göre seçilen kış lastiği. Adet fiyatıdır.", { Mevsim: "Kış", "3PMSF": "Var" }),

  // SARF, BAKIM & AKSESUAR
  f("motorYagi", "Motor Yağı (5W-30 / 5W-40)", "sarf-bakim", "SRF", "601", 1450, ["Castrol", "Mobil", "Shell", "Liqui Moly", "Total", "Petrol Ofisi"], "Orijinal OEM", "tam sentetik / yarı sentetik motor yağı.", "Aracınızın motor koduna uygun viskozitede motor yağı. 1 litre / 4 litre seçenekleri için mesaj verin.", { Viskozite: "5W-30 / 5W-40", Tip: "Sentetik / Yarı Sentetik" }, { best: true }),
  f("antifriz", "Antifriz / Soğutma Sıvısı", "sarf-bakim", "SRF", "602", 550, ["Castrol", "Liqui Moly", "Total", "Shell", "Orijinal OEM"], "Orijinal OEM", "donmaya ve korozyona karşı antifriz.", "Motor soğutma sistemini koruyan, -35°C'ye kadar donmaya dayanıklı soğutma sıvısı.", { Renk: "Mavi / Kırmızı", Hacim: "1 – 5 Litre" }),
  f("frenHidrolik", "Fren Hidroliği (DOT 4)", "sarf-bakim", "SRF", "603", 450, ["Bosch", "ATE", "Castrol", "Liqui Moly"], "Orijinal OEM", "yüksek kaynama noktalı fren hidroliği.", "Fren sisteminde basınç kaybını önler. DOT 4 standardında, orijinal kapalı kutu.", { Standart: "DOT 4", Hacim: "0.5 – 1 Litre" }),
  f("aku", "Akü (60-72 Ah)", "sarf-bakim", "SRF", "604", 3400, ["Varta", "Mutlu", "Exide", "Bosch"], "Orijinal OEM", "yüksek marş akımlı, garantili akü.", "Aracınızın start-stop ve amper ihtiyacına göre seçilir. Eski akü tesliminde indirim uygulanır.", { Kapasite: "60 – 72 Ah", Garanti: "24 Ay" }, { best: true }),
  f("startStopAku", "Start-Stop Akü (AGM / EFB)", "sarf-bakim", "SRF", "605", 5200, ["Varta", "Exide", "Bosch", "Mutlu"], "Orijinal OEM", "start-stop araçlar için AGM/EFB akü.", "Sık start-stop çevrimlerine dayanıklı AGM/EFB akü. BMS kodlaması mağazada yapılır.", { Tip: "AGM / EFB", Garanti: "24 Ay" }),
  f("silecek", "Silecek Takımı (Ön / Arka)", "sarf-bakim", "SRF", "606", 750, ["Bosch", "Valeo", "SWF", "Denso"], "A+ Eşdeğer", "sessiz ve iz bırakmayan silecek seti.", "Aerotwin / çubuksuz silecek teknolojisi; bağlantı tipi araç modeline göre seçilir.", { Konum: "Ön / Arka", Tip: "Aerotwin / Çubuklu" }, { best: true }),
  f("camSuyu", "Cam Suyu / Kış Konsantresi", "sarf-bakim", "SRF", "607", 180, ["Liqui Moly", "Arexons", "Total", "Orijinal OEM"], "A+ Eşdeğer", "buz çözücü konsantreli cam suyu.", "Donmayan, camı temizleyen ve koku yapmayan konsantredir. 1 litre saf / 5 litre kullanıma hazır.", { Hacim: "1 / 5 Litre" }),
  f("temizleyici", "Fren & Conta Temizleme Spreyi", "sarf-bakim", "SRF", "608", 220, ["Liqui Moly", "CRC", "Arexons"], "A+ Eşdeğer", "fren ve metal yüzey temizleme spreyi.", "Fren balatası ve mekanik parçalardaki yağı, tozu ve kiri kalıntı bırakmadan temizler.", { Hacim: "500 ml" }),
  f("lastikTamir", "Lastik Tamir & Dolum Seti", "sarf-bakim", "SRF", "609", 950, ["Continental", "Bosch", "Orijinal OEM"], "A+ Eşdeğer", "yolda patlak lastik için tamir seti.", "Kompresör ve yapıştırıcı/conta kiti ile yolda acil müdahale sağlar.", { İçerik: "Kompresör + Tamir Kiti" }),
  f("temizlemeSeti", "Araç Bakım & Temizlik Seti", "sarf-bakim", "SRF", "610", 1250, ["Liqui Moly", "Meguiar's", "Turtle Wax", "Arexons"], "A+ Eşdeğer", "iç/dış temizlik ve bakım seti.", "Şampuan, cila, iç kokpit temizleyici ve mikrofiber bezleri içeren bakım setidir.", { İçerik: "Şampuan + Cila + Mikrofiber" }),

  // İÇ DONANIM & AKSESUAR
  f("paspas", "3D Paspas / Havuzlu Paspas Takımı", "ic-donanim", "ICS", "701", 2400, ["Orijinal OEM", "Fitmat", "3D Design"], "A+ Eşdeğer", "araca özel kalıplanmış havuzlu paspas.", "Araç tabanına birebir oturan, kaymayan ve kolay temizlenen 4'lü paspas seti.", { İçerik: "4 Parça", Malzeme: "Kauçuk / TPE" }, { best: true }),
  f("koltukKilifi", "Koltuk Kılıfı Takımı", "ic-donanim", "ICS", "702", 3600, ["Orijinal OEM", "Fitmat"], "A+ Eşdeğer", "araca özel dikim koltuk kılıfı.", "Airbag uyumlu, nefes alan kumaş/sunî deri koltuk kılıfı. Model ve koltuk tipine göre dikilir.", { Malzeme: "Kumaş / Sunî Deri", "Airbag": "Uyumlu" }),
  f("direksiyonKilifi", "Direksiyon Kılıfı", "ic-donanim", "ICS", "703", 650, ["Orijinal OEM", "Arexons"], "A+ Eşdeğer", "kaymaz direksiyon kaplaması.", "Direksiyon çapına uygun, kaymaz ve el terini emmeyen kılıf.", { Malzeme: "Deri / Kauçuk" }),
  f("torpido", "Torpido / Göz Kapağı", "ic-donanim", "ICS", "704", 1850, ["Orijinal OEM", "TYC", "Van Wezel"], "A+ Eşdeğer", "kırık torpido gözü ve kapağı.", "Torpido menteşesi veya kapağı için birebir montajlı yedek parça.", { Konum: "Sağ Ön / Yolcu" }),
  f("kapiDoseme", "Kapı Döşemesi / Panel", "ic-donanim", "ICS", "705", 3900, ["Orijinal OEM", "TYC"], "A+ Eşdeğer", "kapı içi döşeme paneli.", "Kapı döşemesi, kol ve plastik kapakları ile birlikte; renk seçeneği teyit edilerek gönderilir.", { Konum: "Ön / Arka Kapı" }, { sides: true }),
  f("konsolKol", "Konsol Kolu / Orta Konsol", "ic-donanim", "ICS", "706", 1450, ["Orijinal OEM", "TYC"], "A+ Eşdeğer", "orta konsol kol dayama ve kapak.", "Kırık veya yıpranmış konsol kol dayama, kapak ve saklama gözü.", { Konum: "Orta Konsol" }),
  f("guneslik", "Güneşlik", "ic-donanim", "ICS", "707", 1800, ["Orijinal OEM", "TYC", "Van Wezel"], "A+ Eşdeğer", "ön cam güneşliği.", "Sağ/sol seçimli, aynalı ve klipsli orijinal ölçü güneşlik.", { Konum: "Sağ / Sol", Ayna: "Dahili" }, { sides: true }),
  f("multimedya", "Multimedya / Android Ekran", "ic-donanim", "ICS", "708", 8900, ["Orijinal OEM", "Continental", "Bosch"], "Performans", "CarPlay / Android Auto destekli multimedya.", "Araca özel çerçeve ve soketlerle gelen, geri görüş kamerası destekli multimedya ünitesi.", { Ekran: "9 – 12 inç", Bağlantı: "CarPlay / Android Auto" }),
  f("geriKamera", "Geri Görüş Kamerası", "ic-donanim", "ICS", "709", 1450, ["Bosch", "Valeo", "Orijinal OEM"], "A+ Eşdeğer", "gece görüşlü geri vites kamerası.", "Geniş açılı, su geçirmez geri görüş kamerası; multimedya veya aynalı ekranla uyumludur.", { Gece: "Gece Görüşlü", Açı: "170°" }),
  f("parkSensoru", "Park Sensörü (PDC)", "ic-donanim", "ICS", "710", 1150, ["Bosch", "Valeo", "Orijinal OEM"], "Orijinal OEM", "ön/arka park sensörü seti.", "Tampona monte edilen ultrasonik park sensörü; beyin ve kablaj dahildir.", { İçerik: "4 Sensör + Beyin + Kablaj" }),
  f("alarm", "Alarm / Merkezi Kilit Sistemi", "ic-donanim", "ICS", "711", 2900, ["Bosch", "Meta System", "Orijinal OEM"], "A+ Eşdeğer", "uzaktan kumandalı alarm ve merkezi kilit.", "Kapı motorları, beyin ve kumandalardan oluşan merkezi kilit/alarm seti.", { İçerik: "Beyin + Kumanda + Aktüatör" }),

  // AYDINLATMA EK
  f("stop", "Arka Stop Lambası", "aydinlatma-far", "AYD", "801", 4900, ["Hella", "Valeo", "TYC", "Magneti Marelli"], "Orijinal OEM", "LED / lamba tipli arka stop.", "Arka stop lambası komple; soketi ve contasıyla birlikte gelir, ECE onaylıdır.", { Teknoloji: "LED / Akkor", "ECE Onayı": "Var" }, { sides: true }),
  f("sisFari", "Sis Farı", "aydinlatma-far", "AYD", "802", 2300, ["Hella", "Valeo", "TYC"], "Orijinal OEM", "ön tampon sis farı.", "Ön tampona birebir oturan sis farı; ampul ve soketi ile birlikte.", { Konum: "Ön Tampon", Ampul: "Dahil" }, { sides: true }),
  f("xenonBalast", "Xenon Balast / Beyni", "aydinlatma-far", "AYD", "803", 3200, ["Hella", "Valeo", "Bosch", "Denso"], "Orijinal OEM", "xenon far ateşleme balastı.", "Xenon farın yanmaması veya titremesi durumunda balast ve ateşleyici değişimi yapılır.", { Tip: "Xenon Balast 35W" }),
  f("farAmpulu", "Far Ampülü (H7 / D1S / LED)", "aydinlatma-far", "AYD", "804", 1250, ["Osram", "Philips", "Bosch", "Hella"], "Orijinal OEM", "güçlü ve uzun ömürlü far ampulü.", "H7, H4, D1S/D3S ve LED seçenekleriyle aracınıza uygun far aydınlatması.", { Tip: "H7 / D1S / LED", Paket: "2 Adet" }, { best: true }),

  // KAPORTA EK
  f("onTampon", "Ön Tampon (Boyaya Hazır)", "kaporta-dis-aksam", "KPT", "901", 7500, ["TYC", "Van Wezel", "Orijinal OEM"], "A+ Eşdeğer", "astarlı, boyaya hazır ön tampon.", "Park sensörü/sis farı yuvalı, araca uygun ön tampon. Montaj klipsleri ve file satılır.", { Renk: "Boyaya Hazır Astarlı" }),
  f("arkaTampon", "Arka Tampon (Boyaya Hazır)", "kaporta-dis-aksam", "KPT", "902", 6900, ["TYC", "Van Wezel", "Orijinal OEM"], "A+ Eşdeğer", "astarlı arka tampon.", "Park sensörü yuvalı, boyaya hazır arka tampon.", { Renk: "Boyaya Hazır Astarlı" }),
  f("kaput", "Kaput", "kaporta-dis-aksam", "KPT", "903", 12000, ["Orijinal OEM", "TYC"], "A+ Eşdeğer", "boyaya hazır kaput.", "Aracın modeline göre üretilmiş, astarlı kaput. Menteşeler ayrıca monte edilir.", { Renk: "Astarlı" }),
  f("camurluk", "Çamurluk", "kaporta-dis-aksam", "KPT", "904", 4800, ["Orijinal OEM", "TYC", "Van Wezel"], "A+ Eşdeğer", "ön çamurluk.", "Darbe almış çamurluk için astarlı sac parça. Sağ/sol seçilmelidir.", { Konum: "Ön / Arka" }, { sides: true }),
  f("altMuhafaza", "Alt Muhafaza / Motor Koruması", "kaporta-dis-aksam", "KPT", "905", 2200, ["Orijinal OEM", "Febi Bilstein", "TYC"], "A+ Eşdeğer", "motor alt muhafazası.", "Motoru taş ve su sıçramasından koruyan alt muhafaza; bijon ve klipsleri ile satılır.", { Malzeme: "Plastik / Sac" }),

  // ELEKTRİK & SENSÖR EK
  f("ecu", "Motor Beyni (ECU)", "elektrik-sensor", "ELK", "1001", 12500, ["Bosch", "Siemens", "Continental", "Orijinal OEM"], "Orijinal OEM", "motor kontrol ünitesi.", "Motor beyni yazılım ve immobilizer eşleştirmesi gerektirir. Şasi/motor kodu ile teyit edilir.", { Tip: "Motor Kontrol Ünitesi" }, { warranty: 12 }),
  f("absBeyni", "ABS Beyni / Hidrolik Ünite", "elektrik-sensor", "ELK", "1002", 9800, ["Bosch", "ATE", "Continental", "Orijinal OEM"], "Orijinal OEM", "ABS/ESP hidrolik kontrol ünitesi.", "ABS arıza lambası ve frenleme müdahalesi hatalarında kullanılır; kodlama gerekir.", { Tip: "ABS / ESP Ünitesi" }, { warranty: 12 }),
  f("airbag", "Airbag / Hava Yastığı", "elektrik-sensor", "ELK", "1003", 6200, ["Autoliv", "Takata", "Bosch", "Orijinal OEM"], "Orijinal OEM", "sürücü/yolcu hava yastığı.", "Kaza sonrası airbag için değişim; mutlaka şasi ve donanım koduyla teyit edilmelidir.", { Konum: "Sürücü / Yolcu / Yan" }, { warranty: 12 }),
  f("gosterge", "Gösterge Paneli / Kumanda", "elektrik-sensor", "ELK", "1004", 7900, ["VDO", "Bosch", "Orijinal OEM"], "Orijinal OEM", "dijital gösterge paneli.", "Kilometre ve gösterge arızalarında kullanılan panel; immobilizer/şasi eşleşmesi gerekir.", { Tip: "Dijital / Analog" }, { warranty: 12 }),
  f("havaAkis", "Hava Akış / MAF Sensörü", "elektrik-sensor", "ELK", "1005", 2350, ["Bosch", "Denso", "Pierburg"], "Orijinal OEM", "hava akışmetre sensörü.", "Motor çekiş düşüklüğü, rölanti ve duman sorunlarında hava akış sensörü değişimi.", { Tip: "MAF / MAP" }),
  f("enjektor", "Enjektör (Common Rail)", "elektrik-sensor", "ELK", "1006", 5400, ["Bosch", "Delphi", "Denso", "Siemens"], "Orijinal OEM", "common rail dizel enjektör.", "Kaçak ve püskürtme testi yapılmış enjektör. Şasi ile kod eşleşmesi yapılmalıdır.", { Tip: "Dizel / Benzinli" }, { warranty: 12 }),

  // SOĞUTMA & KLİMA EK
  f("intercooler", "Intercooler", "sogutma-klima", "SGT", "1101", 5900, ["Mahle", "Valeo", "Nissens"], "Orijinal OEM", "turbo besleme havasını soğutan intercooler.", "Turbo performans kaybı ve çatlak/kaçak durumlarında kullanılan alüminyum intercooler.", { Malzeme: "Alüminyum" }),
  f("radyatorFani", "Radyatör Fanı / Pervanesi", "sogutma-klima", "SGT", "1102", 4200, ["Bosch", "Valeo", "Mahle", "Denso"], "Orijinal OEM", "motor soğutma fanı.", "Hararet ve klima soğutma performansını koruyan radyatör fanı ve motoru.", { Voltaj: "12V" }),
  f("klimaRezistans", "Klima Fan Rezistansı / Motor", "sogutma-klima", "SGT", "1103", 2650, ["Valeo", "Mahle", "Bosch", "Orijinal OEM"], "A+ Eşdeğer", "iç üfleme fan motoru.", "Kalorifer/klima fanının çalışmaması veya tek kademede kalması durumunda değişir.", { Tip: "Fan Motoru / Rezistans" }),
];

const EXISTING_AS_MASS: MassFamily[] = Object.entries(FAMILIES).map(
  ([key, family]) => ({ key, ...family })
);

export const MASS_FAMILIES: MassFamily[] = [
  ...EXISTING_AS_MASS,
  ...EXTRA_FAMILIES,
];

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

function buildMassParts(): SeedPartInput[] {
  const out: SeedPartInput[] = [];
  const brandList = ALL_GENERATION_BRANDS;

  brandList.forEach((brand, brandIdx) => {
    MASS_FAMILIES.forEach((fam, famIdx) => {
      const sides: Array<string | undefined> = fam.sides
        ? ["Sol", "Sağ"]
        : [undefined];

      sides.forEach((side, sideIdx) => {
        const h = hash(`${brand.slug}:${fam.key}:${side ?? "T"}`);
        const factor = 0.92 + (h % 16) / 100;
        const market = Math.max(
          150,
          Math.ceil((fam.base * brand.tier * factor) / 50) * 50
        );
        const price = Math.round(market * (1 - DISCOUNT_RATE));
        const sku = `UCL-G-${String(brandIdx + 1).padStart(3, "0")}-${String(
          famIdx + 1
        ).padStart(3, "0")}${side ? (sideIdx === 0 ? "L" : "R") : ""}`;

        const code = `${brand.slug
          .replace(/[^a-z0-9]/gi, "")
          .slice(0, 3)
          .toUpperCase()}${fam.code}${100 + (h % 900)}${letter(h)}`;
        const cross1 = `${fam.code}${100 + ((h >>> 5) % 900)}${letter(h >>> 3)}`;
        const cross2 = `${fam.code}${100 + ((h >>> 9) % 900)}${letter(h >>> 7)}`;

        const stock = h % 19 === 0 ? 0 : 4 + (h % 60);
        const name = `${brand.name} ${side ? `${side} ` : ""}${fam.title}`;
        const imageUrl = fam.image
          ? `/images/products/${fam.image}.jpg`
          : resolveImage(fam.title, fam.category);

        out.push({
          sku,
          oem: code,
          cross: `${cross1}, ${cross2}`,
          name,
          category: fam.category,
          manufacturer:
            fam.manu[(h >>> 4) % fam.manu.length] ?? "Orijinal OEM",
          quality: fam.quality,
          price,
          compareAt: market,
          stock,
          warranty: fam.warranty ?? 24,
          featured: h % 89 === 0,
          bestSeller: Boolean(fam.best) && h % 3 === 0,
          shortDesc: `${brand.name} marka/model araçlar için ${fam.blurb}`,
          description: `${brand.name} marka tüm modellerde kullanılabilen ${fam.title.toLocaleLowerCase(
            "tr-TR"
          )}. ${fam.desc} Üçel Oto Maslak deposundan aynı gün kargolanır; katalog dışı / stokta olmayan ürünler 1-5 iş gününde tedarik edilir. Sipariş öncesinde şasi numaranızla ücretsiz uyum teyidi yapılır.`,
          specs: {
            ...fam.specs,
            ...(side ? { Taraf: side } : {}),
            "Uyumluluk": `${brand.name} tüm modeller`,
            "Tedarik": stock === 0 ? "Sipariş Üzerine (1-5 İş Günü)" : "Maslak Stok",
            Garanti: `${fam.warranty ?? 24} Ay`,
          },
          fitments: [
            {
              brand: brand.slug,
              yearStart: 1990,
              yearEnd: 2026,
              engine: fam.engine ?? "Tüm Motorlar",
            },
          ],
        });
      });
    });
  });

  return out;
}

export const MASS_PARTS: SeedPartInput[] = buildMassParts();
