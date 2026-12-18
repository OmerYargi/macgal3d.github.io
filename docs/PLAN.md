# Aşama 1: Plan

Konsept: **"Bir Ödemenin Yolculuğu"**. Kararlar ve gerekçeleri için `DECISIONS.md` dosyasına bakın.

## 1. Hikâye haritası

Ziyaretçi sayfayı kaydırdıkça kamera tek, kesintisiz bir yol izler. Yolun boyunca **veri hattı**
(logodaki kapsül çizgilerinden türeyen, içinde ışık paketleri akan ince bir tüp) uzanır. Bu hat bir
ödemenin otomattan panele yolculuğunu temsil eder ve tüm durakları birbirine bağlar.

| # | Durak | Sahne (3D) | HTML katmanı | His |
|---|---|---|---|---|
| 0 | **Hero** | Karanlık "vitrin"de tek prosedürel spiralli otomat (`HERO_SPEC`, stok otomatıyla aynı model): 5 raf × 4 helezon, farklı ürün tipleri, MOBVEND panolu üst kısım, kolonda ekran + terminal + tuş takımı. Zeminde yumuşak yansıma halkası. | H1 "Otomatlarınızı akıllandırıyoruz", alt metin, 2 CTA | Merak, premium |
| 1 | **Ödeme** | Kamera terminale yaklaşır. Bir telefon (kapsül) terminale dokunur, NFC halkaları yayılır, ödeme onayında yeşil darbe. 6 ödeme yöntemi diski yörüngede döner. | "Ödeme Sistemleri" + yetenekler + ödeme logoları | Hız, güven |
| 2 | **Personel Kart** (K32) | Üç dev kartın üstünde üç mekân (spor salonu, fabrika, şirket); öndekinde kart tanımlanır, bakiye halkası dolar, kart terminale okutulur, tutar eksilir. | "Kişiye özel kart, sizin belirlediğiniz bakiye" + mekân düğmeleri + dört adım; ayrıntı `/#personel-kart` panelinde | Denetim |
| 3 | **Entegrasyon** | Otomatın gövdesi saydamlaşır (röntgen). Terminalden kontrol kartına MDB hattı ışır. Arkada farklı tipte 5 otomat (atıştırmalık, kahve, çift gövde, masaüstü, kombi — `parts/BrandMachines.tsx`, logosuz) yerden yükselir; her birinin MOBVEND terminalinden veri hattı çıkar. | "Sektörün lider otomat markalarıyla tam uyumlu" + marka logoları + teknik özet | "Benim otomatıma da uyar" |
| 4 | **Telemetri** | Paket gökyüzüne yükselir. Yüzlerce düğümden (instancing) oluşan bir takımyıldızı (filo). Düğümler nabız atar, bazıları merkeze sinyal gönderir. | "Telemetri & Uzaktan Yönetim" + yetenekler + Rakamlarla MOBVEND | Ölçek, kontrol |
| 5 | **Stok** | Spiralli otomatın 3/4 açıdan kesit görünümü (`parts/SpiralMachine.tsx`): 5 raf × 5 krom helezon, rafta farklı ürün tipleri; satış olunca spiral döner ve ürün düşer, kritik şerit pembe yanıp söner ve yeniden dolar, kolondaki ekran şerit doluluğunu gösterir. | "Envanter & Stok Takibi" + yetenekler | Önceden görmek |
| 6 | **Raporlama** | Siyah cam kaidede saatlik satış dağılımı biçiminde yükselen 24 yuvarlatılmış, ışıklı sütun (cama yansır), arkada eğilim levhası ve ölçek kafesi, kalın 3B halka grafik; dörtte üç açıyla (K23). Temsilîdir, rakam yoktur. | "Şeffaf ve Detaylı Finansal Raporlama" + filtreler + analitik içgörüler | Şeffaflık |
| 7 | **Tek platform** | Üç modül halkası (ödeme / telemetri / stok) bir çekirdeğin etrafında birleşir. | "Üç modül, tek platform" + "Tüm Otomatlarınız, Tek Panelde" 6 özellik | Bütünlük |
| 8 | **Uygulama alanları** | Döner tabla üzerinde 6 prosedürel silüet: otomat, araç yıkama, şarj istasyonu, kahve makinesi, su dolum, bahşiş noktası. | "Doğru altyapı her şeyi değiştirir!" + 6 alan | Kapsam |
| 9 | **İletişim (CTA)** | Kamera geri çekilir. Tüm veri hatları birleşip büyük **3D M logosuna** ulaşır: otomat rafında yandan görünen yayın iki sarımı M'yi çizer; motor yayı döndürünce ürün düşer (K34). | "Otomatlarınızı birlikte dijitalleştirelim" + telefon, WhatsApp, e-posta, adres, form bağlantısı | Kapanış, eylem |

Kamera her durakta kısa bir süre **bekler** (bölüm ekranın ortasındayken sabit kalır), duraklar arasında
yumuşak eğriyle uçar. Fare hareketi kameraya hafif paralaks verir.

## 2. Klasör yapısı

```
mobvend-3d/
  docs/                     PLAN.md, DECISIONS.md
  public/images/            Kaynaktan kopyalanan (seçilmiş) görseller + logo
  src/
    app/                    Route'lar: yalnızca ana sayfa ve blog (K22'den beri site tek sayfadır)
      page.tsx              Ana sayfa: SSR bölümler + paneller (Çözümler, Hakkımızda, SSS, İletişim, hukuki) + istemci 3D deneyimi
      blog/
      sitemap.ts robots.ts not-found.tsx layout.tsx globals.css
    content/
      site.config.ts        ★ TEK DÜZENLEME DOSYASI: metinler, renkler, kamera noktaları, aç/kapa anahtarları
      faq.ts                SSS (site.config.ts içinden yeniden dışa aktarılır)
      blog/*.mdx            Blog yazıları
    components/
      layout/               Header, Footer, MobileNav, PageHero, WhatsAppButton, CookieConsent, ikonlar
      home/                 StopSection, HomeStops, Loader, StopNav
      three/                3D deneyim (yalnızca istemci)
        Experience.tsx      Canvas + kalite ayarı + PerformanceMonitor
        ExperienceLoader.tsx  dynamic(ssr:false) sarmalayıcısı + WebGL tespiti + yedek
        CameraRig.tsx       Kamera yolu, bekleme noktaları, paralaks, dönüşte yatış
        scroll-store.ts     Kaydırma → durak ilerlemesi (hız tavanı, geçişi tamamlama — K25)
        motion.ts · MotionBlurPass.ts   Kameranın kare hareketi + hareket bulanıklığı (K25)
        quality.ts          Cihaz seviyesi (yüksek / düşük)
        palette.ts          site.config renklerinden THREE.Color'lar
        parts/              VendingMachine, PaymentTerminal, MMark3D, DataRail, Backdrop,
                            Glyphs, Streaks, Aurora, stage-layout (arka plan canlılığı — K24)
        stops/              Her durak ayrı bileşen
      ui/                   Faq, SectionHead, MapEmbed, LazyVideo
      blog/                 PostCard, Callout, Figure
    lib/                    blog.ts, email/, slugify.ts, useReducedMotion.ts
```

## 3. Bileşen listesi

| Bileşen | Tür | Görev |
|---|---|---|
| `HomeStops` | Sunucu | `site.config.ts → home.stops` dizisini `<section data-stop>` olarak render eder (SEO, klavye, JS'siz okuma) |
| `ExperienceLoader` | İstemci | WebGL varsa 3D'yi dinamik yükler (`ssr:false`), yoksa CSS yedek zemini gösterir |
| `Experience` | İstemci | `<Canvas>`, DPR sınırı, `PerformanceMonitor`, `AdaptiveDpr`, kalite seviyesi |
| `CameraRig` | İstemci | Kamera konum/bakış eğrileri, `maath/easing` ile sönümleme, fare paralaksı |
| `scroll-store` | İstemci | Bölümlerin ekrandaki konumundan sürekli "durak indeksi" üretir |
| `DataRail` | 3D | Tüm yolu bağlayan tüp + instanced ışık paketleri |
| `VendingMachine`, `PaymentTerminal` | 3D | Prosedürel modeller; ileride `.glb` ile değiştirilebilir (`modelUrl` prop'u) |
| `MMark3D` | 3D | Logodaki 4 kapsül çizgiden 3D işaret (SVG koordinatlarından birebir) |
| `stops/*` | 3D | Her durağın kendi sahnesi; durağa yakınlıkla görünür/aktif olur |
| `Loader` | Sunucu + CSS | Marka yükleme ekranı; sahne hazır olunca ya da en geç 2,6 sn'de kaybolur |
| `StopNav` | İstemci | Sağ kenarda durak noktaları (çapa bağlantıları, `aria-current`) |

## 4. İçerik eşleştirme tablosu (eski bölüm → yeni durak)

| Kaynak sitedeki bölüm | Kaynak dosya | Yeni yer |
|---|---|---|
| Hero (H1, dönen kelimeler, CTA'lar) | `app/page.tsx` | Durak 0 |
| Platform → Ödeme Sistemleri | `platform/PlatformSection.tsx` | Durak 1 |
| Ödeme yöntemleri logoları | `app/page.tsx` | Durak 1 |
| Entegrasyon ağı (markalar, teknik özet) | `brands/BrandsShowcase.tsx` | Durak 3 |
| Öne çıkanlar: Cihaz Yönetimi | `app/page.tsx` | Durak 4 (metin birleştirildi) |
| Platform → Telemetri & Uzaktan Yönetim | `platform/PlatformSection.tsx` | Durak 4 |
| Rakamlarla MOBVEND | `analytics/SalesAnalytics.tsx` | Durak 4 (aç/kapa) |
| Platform → Envanter & Stok Takibi; Öne çıkanlar: Stok Kontrolü | `PlatformSection.tsx`, `page.tsx` | Durak 5 |
| Finansal Raporlama + panel galerisi | `app/page.tsx`, `DashboardGallery` | Durak 6 (galeri yerine 3D grafik, bkz. K3) |
| Satış Analitiği (içgörüler); Öne çıkanlar: Satış Raporları | `SalesAnalytics.tsx`, `page.tsx` | Durak 6 |
| "Üç modül, tek platform" kapanışı | `PlatformSection.tsx` | Durak 7 |
| "Tüm Otomatlarınız, Tek Panelde" 6 özellik | `app/page.tsx` | Durak 7 |
| Uygulama alanları | `app/page.tsx` | Durak 8 |
| Referanslar | `testimonials/Testimonials.tsx` | Gizli (K4); açılırsa durak 9'den önce |
| Hakkımızda CTA + footer iletişim bilgileri | `hakkimizda/page.tsx`, `Footer.tsx` | Durak 9 |
| Çözümler, Hakkımızda, SSS, Blog, İletişim, Gizlilik, Çerez | `app/*` | Aynı URL'lerde 2D sayfalar |

## 5. URL ve SEO

- **K22 (15.12.2026) ile değişti:** gerçek adresler yalnızca `/`, `/blog/`, `/blog/[slug]/`, `/blog/feed.xml`.
  `/cozumler/`, `/hakkimizda/`, `/sss/`, `/iletisim/`, `/gizlilik-politikasi/`, `/cerez-politikasi/` ana sayfadaki
  panellere (`/#cozumler` …) yönlenir (`src/lib/legacy-redirects.json`). SEO bedeli: DECISIONS K22, A14.
- Kaynak sitedeki yönlendirmeler aynen taşınır (GitHub Pages'te 301 yok: K19).
- Ana sayfadaki eski çapa `#home-explore` korunur (ödeme durağının `id`'si).
- Metadata, Open Graph, Organization / BreadcrumbList / FAQPage / BlogPosting JSON-LD taşınır.

## 6. Performans bütçesi

| Ölçüt | Hedef |
|---|---|
| 3D varlıklar | ~0 MB (tamamen prosedürel), `.glb` eklenirse ≤ 10 MB, Draco/Meshopt |
| DPR | Yüksek seviye `[1, 1.75]`, düşük seviye `[1, 1.25]`; `PerformanceMonitor` düşürür |
| Instancing | Ürünler, filo düğümleri, spiraller, grafik çubukları, veri paketleri |
| Gölge | Yok (gerçek gölge yerine sahte temas gölgesi) |
| Post-processing | Yok (K21: aydınlık stüdyo görünümü; bloom + vinyet kaldırıldı) |
| Reduced motion | `frameloop="demand"`, kamera duraklar arasında anında geçer, boşta animasyon yok |

---

## Durum (2026-12-14)

| Aşama | Durum | Doğrulama |
|---|---|---|
| 0 Analiz | Tamam | Rapor sohbette; kararlar `DECISIONS.md` |
| 1 Plan | Tamam | Bu dosya |
| 2 İskelet | Tamam | build + tsc temiz |
| 3 Sahneler | Tamam — 9 durağın tamamı (`components/three/stops/*`) | Masaüstü 1440×900, mobil 390×844 ekran görüntüleri; konsolda hata yok |
| 4 İnce ayar | Tamam — kamera kadrajları, ışık, mobil logo alanı | Ekran görüntüleriyle |
| 5 Optimizasyon | Tamam — kalite seviyeleri, hareketi azalt, WebGL'siz yedek, lint | Üretim derlemesinde: sahne hazır 1,3–2,1 sn (masaüstü/mobil), hareketi azalt 1,4 sn, WebGL'siz 0,8 sn |
| 6 Teslim | Tamam — `README.md` | — |
| 7 Baştan tasarım (K21, 14.12.2026) | Tamam — "Stüdyo" tasarım dili, ana sayfa + tüm alt sayfalar | typecheck + lint + build temiz; üretim derlemesinde masaüstü 2558×1276, 1280×720, dikey 1024×1366 ve mobil 390×844 ekran görüntüleri. **Yeniden ölçülmedi:** FPS, yükleme süreleri, hareketi azalt modu ve gerçek cihaz |
| 8 Tek sayfa + "Sinema" (K22, 15.12.2026) | Tamam — ana sayfa koyu sinematik görünümde baştan tasarlandı; alt sayfalar panellere taşındı; blog değişmedi | typecheck + lint + build temiz; statik çıktıda masaüstü 1705×1276 ile 390×844 ve 768×900 çerçeveler, paneller, menü, akış düzeni; konsolda hata yok; baştan sona kaydırmada ortalama 143 kare/sn (144 Hz, masaüstü ekran kartı). **Ölçülmedi:** gerçek telefon, Safari/Firefox, ekran okuyucu, hareketi azalt |

Ölçüm ortamı notu: FPS ve süreler tek makinede (RTX 3070 Ti, headless Chrome, yerel sunucu) ölçüldü.
Orta seviye bir telefonda 30 FPS hedefi **gerçek cihazda test edilmedi**; düşük seviye bütçesi bu hedef
için tasarlandı ama doğrulanması gerekir.
