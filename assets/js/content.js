/* Site içeriği: metinleri buradan düzenleyin. */
window.CONTENT = {
  cases: [
    {
      id: "enerji", cat: "uretim", ico: "⚡", where: "Döküm & talaşlı imalat",
      title: "Enerji izleme sistemi",
      short: "İndüksiyon ocaklarının tüketimini PLC'den SQL'e akıttık; vardiya ve ekip bazında analizle arızalı bobini bulduk.",
      metric: "~%12 düşük enerji faturası",
      tags: ["PLC", "RS232", "SQL Server", "ETL", "Power BI"],
      problem: "Elektrikle ısıtılan indüksiyon ocakları her ay çok yüksek fatura çıkarıyordu ve tüketimin nereden geldiği bilinmiyordu.",
      approach: "Otomasyon mühendisiyle birlikte ocaklardaki enerji verisini RS232 bağlantısı ve PLC üzerinden SQL veritabanına yazdırdık. Veriyi vardiya ve ekip bilgisiyle eşleştirip karşılaştırmalı raporladım.",
      role: "PLC kurulumu otomasyon mühendisindeydi. ETL süreci, vardiya ve ekip eşleştirmesi, analiz ve yorum bendeydi.",
      result: "Tüketimi anormal olan arızalı bir bobin tespit edildi. Yıl içindeki tarife zamlarına rağmen yıllık enerji faturası yaklaşık %12 azaldı."
    },
    {
      id: "fiyat", cat: "dijital", ico: "🧮", where: "Metal ambalaj üreticisi",
      title: "Fiyat teklif sistemi (ürün sahibi)",
      short: "Tüm kalıpların maliyet parametrelerini modelledim; günler süren teklifler dakikalara indi.",
      metric: "Teklif süresi: gün → dakika",
      tags: ["Ürün sahipliği", "Maliyet modeli", "Supabase", "Vercel"],
      problem: "Her müşteri için teklif elle hazırlanıyordu: uzun sürüyor, kişiden kişiye fark ediyor ve hataya açık oluyordu.",
      approach: "4 aylık projede tüm kalıpların ölçü, hacim ve birim ağırlık bilgilerini; renk, kabartma ve opsiyonlar dahil maliyeti etkileyen her parametreyi tek tek modelleyip sisteme entegre ettim.",
      role: "Ürün sahibi: maliyet modelini, iş kurallarını ve kabul kriterlerini ben tanımladım, geliştirme sürecini yönettim. Kodu ben yazmadım.",
      result: "Teklifler artık dakikalar içinde ve sapma olmadan hazırlanıyor. Satış ekibi standart araç olarak kullanıyor, yönetimden olumlu geri bildirim aldı."
    },
    {
      id: "scada", cat: "veri", ico: "🏭", where: "Metal ambalaj üreticisi",
      title: "Üretim izleme ekranı (SCADA tarzı)",
      short: "Fabrika katlarının yerleşim planı üzerinde 30+ makinenin anlık işi ve arıza kayıtları tek ekranda.",
      metric: "30+ makine · sahadaki ekranlarda",
      tags: ["Netsis ERP", "T-SQL", "Power BI", "Görselleştirme"],
      problem: "Hangi makinenin ne çalıştığını ve nerede duruş olduğunu görmek için sahaya inmek ya da birine sormak gerekiyordu.",
      approach: "Her katın yerleşim planını alıp makineleri yerleştirdim. Operatörlerin Netsis'e girdiği iş başlangıç ve arıza kayıtlarını SQL ile okuyup makinenin üzerine gelince iş emrini gösteren bir ekran kurdum.",
      role: "Tasarım, veri modeli, SQL sorguları ve rapor bende. PLC bağlantısı yok; veri ERP girişlerinden geliyor.",
      result: "Üretim sahasındaki ekranlarda kullanılıyor. Bu sitedeki canlı demo, ekranın web üzerinde yeniden kurgusu."
    },
    {
      id: "rs", cat: "veri", ico: "📊", where: "Metal ambalaj üreticisi",
      title: "Lisanssız kurumsal raporlama",
      short: "Excel'e dağılmış sorguları şirket içi Power BI Report Server'a taşıdım.",
      metric: "15+ kullanıcı · sıfır lisans maliyeti",
      tags: ["Power BI Report Server", "SQL Server", "DAX", "Yıldız şema"],
      problem: "Sorgular onlarca Excel dosyasına dağılmıştı, raporlar açılmıyordu ve sunucu sık sık yanıt veremiyordu.",
      approach: "Tüm departmanların süreçlerini ve veri ihtiyaçlarını çıkardım. Bulut lisansı yerine şirket içi Power BI Report Server kurup sorguları yıldız şemalı modellere taşıdım.",
      role: "İhtiyaç analizi, sunucu kurulumu, veri modeli ve raporların tamamı.",
      result: "Yönetim dahil 15+ kullanıcı tek kaynaktan raporlara erişiyor. 130+ DAX ölçüsü var, lisans maliyeti sıfır."
    },
    {
      id: "firetakip", cat: "dijital", ico: "🗂️", where: "Metal ambalaj üreticisi",
      title: "Fire takip uygulaması",
      short: "Excel'deki dağınık fire kayıtlarını hat, makine ve usta bazında toplayan uygulama.",
      metric: "Tek veri kaynağı · kolay giriş",
      tags: ["Uygulama geliştirme", "SQL", "AI destekli geliştirme"],
      problem: "Fire, basit bir Excel'de tutuluyordu: farklı formatlar, eksik kayıtlar ve analiz yapılamayan bir karmaşa vardı.",
      approach: "Ustaların kullanacağı sade bir giriş ekranı tasarladım: makineye göre hazır seçimler ve az alan. Uygulamayı AI araçlarıyla geliştirdim.",
      role: "İhtiyaç analizi, tasarım, geliştirme ve sahada kullanıcı eğitimi.",
      result: "En büyük etki kullanım kolaylığı oldu. Fire raporlaması tek ve güvenilir bir kaynağa bağlandı."
    },
    {
      id: "fire", cat: "uretim", ico: "♻️", where: "Döküm & talaşlı imalat",
      title: "Fire azaltma programı",
      short: "50+ ürünlük kampana ve fren diski gamında fire matrisi, sebep analizi ve önleyici faaliyet toplantıları.",
      metric: "Belirgin fire düşüşü",
      tags: ["Fire matrisi", "Kök neden analizi", "Pareto", "Power BI", "PDCA"],
      problem: "Dökümhane ve talaşlı imalatta fire, şirketin en büyük maliyet kalemlerinden biriydi.",
      approach: "Dökümhane ve talaşlı imalat firelerini ürün x hafta matrisinde topladım; her hücrede sebep, vardiya, ekip ve makine kırılımı vardı. O hafta üretilecek ürünleri geçmiş firelerine göre sıralayıp önleyici faaliyet toplantılarının gündemini bu listeyle kurdum, Power BI ile düzenli takip ettim.",
      role: "Analiz, raporlama ve toplantıların kurgusu ile takibi.",
      result: "Fire belirgin şekilde düştü. Rakam, ticari bilgi olduğu için paylaşılmıyor."
    },
    {
      id: "portal", cat: "dijital", ico: "🧭", where: "Metal ambalaj üreticisi",
      title: "Yönetim karar destek portalı",
      short: "Üretim, finans, stok, satın alma ve ciro tek ekranda; yalnızca yönetime yetkili web raporu.",
      metric: "Yönetim ekibi aktif kullanıyor",
      tags: ["Web uygulaması", "SQL", "Yetkilendirme"],
      problem: "Yönetim farklı departmanların verisini ayrı ayrı raporlardan topluyordu.",
      approach: "Kurumsal göstergeleri web sitesi mantığında tek bir ekranda topladım. Şirket portalında yalnızca yönetim ekibinin görebileceği şekilde yetkilendirildi.",
      role: "İhtiyaç analizi, veri hazırlığı, geliştirme (AI destekli) ve canlıya alma.",
      result: "Yönetimin düzenli kullandığı tek ekranlık karar destek aracı oldu."
    },
    {
      id: "erp", cat: "veri", ico: "🗺️", where: "Metal ambalaj üreticisi",
      title: "ERP veri haritası & kalıp portföyü",
      short: "Netsis tablolarının haritası ve kalıpların ciro katkısına göre ABC sınıflandırması.",
      metric: "Robot yatırımı ve MOQ kararlarına veri",
      tags: ["Netsis ERP", "Veri sözlüğü", "ABC/Pareto"],
      problem: "Hangi verinin hangi ERP tablosunda olduğu belirsizdi. Kalıp portföyüyle ilgili kararlar sezgiyle veriliyordu.",
      approach: "Netsis veritabanının tablo haritasını ve veri sözlüğünü çıkardım. Kalıpları kümülatif ciro payına göre çekirdek, atıl ve ölü olarak sınıflandıran raporu kurdum.",
      role: "Veri keşfi, dokümantasyon ve analiz.",
      result: "Tüm raporlama projelerinin veri temeli oluştu. Robot yatırımı, minimum sipariş miktarı ve esnek fiyatlandırma kararlarına girdi sağlandı."
    },
    {
      id: "isg", cat: "uretim", ico: "🦺", where: "Döküm & talaşlı imalat",
      title: "İSG kaza risk haritası",
      short: "İmalathanelerin kuş bakışı planında kazaların yoğunlaştığı noktalar ve önleyici öneriler.",
      metric: "Mekânsal risk analizi",
      tags: ["İSG", "Yerleşim planı", "Görselleştirme"],
      problem: "Kaza kayıtları vardı ama nerede yoğunlaştıkları görünmüyordu.",
      approach: "Atölyelerin kuş bakışı planları üzerinde insan ve kaza yoğunluğunu gösteren haritalar hazırladım, her bölge için önleyici faaliyet önerdim.",
      role: "Veri derleme, haritalama ve öneriler.",
      result: "İSG çalışmalarına bölge bazlı öncelik listesi sağlandı."
    },
    {
      id: "dd", cat: "dijital", ico: "📝", where: "Döküm & talaşlı imalat",
      title: "Dijital dönüşüm komitesi",
      short: "Süreç haritalama ve kâğıt üzerindeki talep ve onay akışlarının dijitale taşınması.",
      metric: "Kâğıttan dijitale",
      tags: ["Süreç haritalama", "Draw.io", "Power Automate"],
      problem: "Talep ve onaylar kâğıt üzerinde dolaşıyordu: kayıp, gecikme ve izlenemezlik vardı.",
      approach: "Süreçleri haritalayıp darboğazları çıkardım. Akışları dijital formlara ve otomasyonlara taşıdım. SAP kaynaklı tekrarlayan veri işlerini Python ve Power Automate ile otomatikleştirdim.",
      role: "Komitede aktif üye: analiz, tasarım ve otomasyon.",
      result: "Onay akışları izlenebilir hale geldi, manuel veri işleme hataları azaldı."
    },
    {
      id: "validator", cat: "altyapi", ico: "🛰️", where: "Bağımsız girişim",
      title: "Sunucu altyapısı & kendini onaran izleme",
      short: "Linux sunucuların kurulumu, Bash ile otomasyon, Telegram botuyla 7/24 izleme.",
      metric: "7/24 izleme · otomatik kurtarma",
      tags: ["Linux", "Bash", "Node.js", "Telegram API", "AWS"],
      problem: "Blokzincir validator altyapısı kesintisiz çalışmak zorundaydı.",
      approach: "Hetzner, AWS ve Contabo üzerinde Ubuntu sunucuları kurup güvenliğini sağladım. Kurulumları Bash script'leriyle otomatikleştirip GitBook'ta dokümante ettim.",
      role: "Tek kişilik altyapı: kurulum, güvenlik, otomasyon ve izleme.",
      result: "Node.js ve Telegram API ile sunucu sağlığını izleyen, kesintide kendini yeniden başlatan botlar çalıştı."
    },
    {
      id: "psa", cat: "altyapi", ico: "🤖", where: "Lojistik",
      title: "Süreç otomasyonu & AI çeviri botları",
      short: "Excel tabanlı tekrarlayan işlerin otomasyonu ve üretken yapay zekanın ilk günlerinde çeviri botları.",
      metric: "Haftada 2–5 saat kazanç",
      tags: ["Excel otomasyonu", "Üretken AI", "Power BI"],
      problem: "Ekip, çözüm tasarımı ve proje yönetimi süreçlerinde tekrarlayan idari işlere zaman harcıyordu.",
      approach: "Süreçleri haritalayıp Excel işlerini otomatikleştirdim. Yeni çıkan üretken AI ile çeviri botları kurup ekibe eğitim verdim.",
      role: "Analiz, otomasyon, eğitim ve KPI raporlaması.",
      result: "Ekibe haftada 2–5 saat kazandırıldı. KPI'lar Power BI ile yönetime taşındı."
    }
  ],

  // "Fark ettik -> düzelttik" satırları (case: açılacak vaka)
  fixes: [
    { case: "enerji", a: "Enerji faturası çok yüksek, tüketimin kaynağı bilinmiyor", b: "Ocak tüketimi PLC'den SQL'e akıyor; arızalı bobin bulundu, fatura ~%12 düştü" },
    { case: "rs", a: "Sorgular Excel'lere dağılmış, raporlar açılmıyor", b: "Şirket içi Report Server: 15+ kullanıcı tek kaynaktan, lisanssız" },
    { case: "fiyat", a: "Teklif her seferinde elle hazırlanıyor, kişiye göre değişiyor", b: "Tüm maliyet parametreleri tek modelde; teklif dakikalar içinde hazır" },
    { case: "scada", a: "Hangi makinenin ne çalıştığını görmek için sahaya inmek gerekiyor", b: "30+ makine kat planı üzerinde, sahadaki ekranlarda canlı" },
    { case: "fire", a: "Aynı fire sebepleri her hafta tekrar ediyor, kimse geçmişe bakmıyor", b: "Fire matrisi: bu hafta üretilecek ürünlerin geçmiş sebepleri toplantıya önceden geliyor" }
  ],
  featured: ["enerji", "fiyat", "scada"],

  portfolio: [
    { id: "01", name: "SCADA Üretim İzleme", folder: "01-scada-uretim-izleme", pages: 6, visuals: 156, measures: 16,
      desc: "Fabrika yerleşim planı üzerinde 48 makinenin anlık durumu: ne üretiyor, kaç kişiyle, hangi arızada.",
      points: ["Kat bazlı yerleşim planı ve makine durum ikonları", "İstasyon verimi: standart süre ÷ gerçekleşen süre", "Arıza ve duruş analizi"],
      imgs: [["01-uretim-analizi", "Üretim analizi"], ["02-zemin-kat-pres", "Zemin kat · pres yerleşim planı"], ["03-matbaa-kesim", "Matbaa ve kesim"], ["05-arizalar", "Arızalar"]] },
    { id: "02", name: "Departman Bazlı Ticaret", folder: "02-departman-ticaret-analizi", pages: 8, visuals: 109, measures: 84,
      desc: "Sipariş, ciro ve cari üçlüsü için departman şablonu: müşteri, kalıp, çeyrek ve tahsilat kırılımları.",
      points: ["Zaman zekâsı: YTD, geçen yıl, çeyrek karşılaştırması", "ISINSCOPE ile hiyerarşiye duyarlı ölçüler", "Alacak ve borç yaşlandırma"],
      imgs: [["01-siparis-musteri", "Sipariş & müşteri"], ["02-ciro", "Ciro"], ["03-cari", "Cari"], ["04-alacak-borc", "Alacak / borç"]] },
    { id: "03", name: "Satın Alma Analizi", folder: "03-satin-alma-analizi", pages: 5, visuals: 51, measures: 16,
      desc: "Açık satın alma siparişleri, termin gecikmeleri ve tedarikçi bakiyeleri.",
      points: ["Sipariş ve gerçekleşen alım: iki ayrı olgu tablosu", "Termin gecikme takibi", "TL / USD çift para birimi"],
      imgs: [["01-anasayfa", "Ana sayfa"], ["02-acik-siparisler", "Açık siparişler"], ["03-tedarikci-bakiye", "Tedarikçi bakiye"], ["04-satin-alim-listesi", "Satın alım listesi"]] },
    { id: "04", name: "Ürün & Kalıp Analizi", folder: "04-urun-kalip-analizi", pages: 4, visuals: 23, measures: 14,
      desc: "Ürün kataloğunu kümülatif ciro payına göre sınıflandırıp robot yatırımına aday kalıpları çıkarır.",
      points: ["Kümülatif pay ile ABC / Pareto", "Çekirdek, atıl ve ölü kalıp ayrımı", "Başka şekilde yaşayan kalıp tespiti"],
      imgs: [["01-kalip", "Kalıp analizi"], ["02-baskili-kalip", "Baskılı kalıp"], ["03-siparis-analizi", "Sipariş analizi"]] }
  ],

  skills: [
    ["Veri & Raporlama", ["SQL / T-SQL", "SQL Server", "Power BI", "DAX", "Power Query", "Report Server (SSRS tabanlı)", "Yıldız şema", "ETL", "İleri Excel"]],
    ["ERP & Üretim", ["Netsis ERP", "SAP veri entegrasyonu", "PLC / RS232 veri toplama", "HMI", "SCADA tarzı izleme", "İş emri & arıza takibi", "Endüstri 4.0"]],
    ["Dijitalleşme", ["Süreç haritalama", "Ürün sahipliği", "AI destekli geliştirme", "Prompt engineering", "Power Automate", "Python otomasyonu", "Git / GitHub"]],
    ["Endüstri Mühendisliği", ["Fire & kayıp analizi", "Enerji verimliliği", "Maliyet & fiyatlandırma", "ABC / Pareto", "Kök neden analizi", "İSG risk analizi"]],
    ["BT & Altyapı", ["Help desk", "Linux (Ubuntu)", "Bash", "AWS / Hetzner", "Sunucu izleme"]],
    ["Python", ["pandas", "NumPy", "EDA", "scikit-learn (temel)"]]
  ],

  timeline: [
    { role: "Üretim İş Zekası Analisti", co: "Masaş Metal Ambalaj Sanayi", date: "Ekim 2025 – Günümüz",
      items: ["Şirket içi Power BI Report Server ile 15+ kullanıcıya lisanssız raporlama", "30+ makinelik SCADA tarzı üretim izleme ekranı",
              "Fiyat teklif sistemi (ürün sahibi) ve fire takip uygulaması", "Yönetim karar destek portalı, Netsis veri haritası, help desk"] },
    { role: "Veri Analisti", co: "EKU", date: "Kasım 2024 – Ağustos 2025",
      items: ["Enerji izleme sistemi: ~%12 düşük fatura", "Fire azaltma programı ve İSG risk haritası", "Dijital dönüşüm komitesi, 7+ otomatik rapor"] },
    { role: "Kurucu & Altyapı Geliştirici", co: "Secure Sentinel (Bağımsız Girişim)", date: "Şubat 2024 – Kasım 2024",
      items: ["Linux sunucu altyapısı ve güvenliği", "Bash otomasyonu, kendini onaran izleme botları"] },
    { role: "Süreç Tasarım Uzmanı", co: "PSA BDP – Alışan", date: "Ekim 2023 – Şubat 2024",
      items: ["Süreç haritalama ve Excel otomasyonu (haftada 2–5 saat kazanç)", "AI çeviri botları, Power BI ile KPI raporlaması"] }
  ]
};
