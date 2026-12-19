# Karar Kaydı (Decision Log)

Bu dosya, site sahibinin "önerini ve mantıklı kararları sen uygula" talimatıyla verilen kararları,
gerekçeleriyle birlikte listeler. Her kararın nasıl geri alınacağı da yazılıdır. Bağımsız bir
gözden geçiren (ör. başka bir model ya da geliştirici) bu dosyayı `docs/PLAN.md` ile birlikte okumalıdır.

Kaynak site: `../mobvend` (yalnızca okundu, hiçbir dosyası değiştirilmedi).
Hedef site: bu klasör (`mobvend-3d`).

---

## K1 — Konsept: "Bir Ödemenin Yolculuğu" (Aşama 0'daki Konsept B)

**Karar:** Ana sayfa, tek bir otomattan başlayıp ödeme → entegrasyon → telemetri → stok → raporlama →
platform → uygulama alanları → iletişim sırasıyla ilerleyen tek bir kamera yolculuğudur. Görsel dil,
yeni logodaki "M" işaretinin 4 kapsül çizgisinden türetilir (veri hatları, raylar, kapanıştaki 3D logo).

**Gerekçe:**
- Kaynak sitenin içerik sırası ile 1:1 örtüşür, metinlerde anlam değişikliği gerekmez.
- Kaynak sitedeki `IntegrationStage` bileşeni zaten "otomat → terminal → panel" zincirini anlatıyordu;
  bu, markanın kendi hikâyesidir.
- Tamamen prosedürel kurulabilir: telifli model/doku gerekmez, 3D varlık bütçesi ~0 MB.

**Reddedilen alternatifler:** "Otomat Şehri" (ağır, jenerik low-poly riskli, mobilde pahalı);
"Kapsül Uzayı" (ürün hiç görünmüyor, B2B ziyaretçi ne satıldığını anlamayabilir).

## K2 — Renk: Yeni logonun mavi-camgöbeği sistemi birincil, pembe yalnızca uyarı rengi

> **Geçersiz:** 14.12.2026'da K21 ile değişti (aydınlık "Stüdyo" paleti). Aşağıdaki metin tarihçe için duruyor.

**Karar:**
- 3D dünyanın ışığı ve vurgu renkleri: logodaki `#00E4FC → #00B3FF → #006BEF` gradyanı ve `#007FC6`.
- Zemin: gece laciverti (`#050b1a`, `#0b1530`) ve marka laciverti `#0d2451`.
- Eski arayüzün birincil CTA rengi olan pembe `#ef305e` yalnızca **uyarı/kritik** anlamında kullanılır
  (kritik stok, form hatası).

**Gerekçe:** 14.12.2026 tarihli "Yeni logo…" commit'iyle marka mavi-camgöbeğine geçmiş, ancak arayüz eski
WordPress temasının pembe-mor paletinde kalmıştı. Yeni sitede logo ile arayüz aynı dili konuşmalı.

**Erişilebilirlik:** Açık zeminde metin/buton mavisi `#006BEF` (beyazla kontrast ≈ 4,8:1, AA).
Koyu zeminde birincil buton camgöbeği `#00E4FC` + gece laciverti metin (≈ 12:1).
`#00B3FF` beyaz metinle AA'yı geçmediği için buton zemini olarak **kullanılmaz**.

**Geri alma:** Tüm renkler `src/content/site.config.ts` → `theme.colors` içinde; değiştirmek yeterli.

## K3 — Panel ekran görüntüleri yeni siteye taşınmadı

**Karar:** `dashboard-1/2/3/7.webp` ve `dashboards.webp` kopyalanmadı. Bunların yerine ana sayfada
prosedürel (temsilî, rakamsız) 3D panel ve grafik kullanılır. Blog yazısındaki `dashboard-4.webp`
görselinin yalnızca "Saatlik Satış Dağılımı" grafiği kırpılarak (`panel-saatlik-dagilim.webp`) kullanıldı.
`otomat-telemetrisi-nedir` yazısının kapak görseli `home-slide-2.webp` (panel izleyen operatör) ile değiştirildi.

**Gerekçe:** Ekran görüntülerinde gerçek müşteri ve işlem verisi görünüyor:
- Kurum/lokasyon adları: Çapa Hastanesi, Gülhane Hastanesi, Tuzla Devlet Hastanesi, Yıldız Teknik Üniversitesi, DHL Kargo vb.
- Cihaz seri numaraları (PAV…), üye işyeri numarası, terminal numarası
- Kartların ilk 6 / son 4 hanesi, onay ve retrieval numaraları
- Haftalık ciro tutarları

Bu veriler ticari sır ve müşteri gizliliği riski taşır. Ayrıca ekranlarda **eski pembe logo** görünüyor.

**Geri alma / öneri:** Demo hesabıyla, yeni logolu ve sahte veriyle yeni ekran görüntüleri alınırsa
`public/images/` altına konup `site.config.ts` içinden kullanılabilir.

## K4 — Referans yorumları varsayılan olarak gizli

**Karar:** "Caner Demir / Elif Aydın / Burak Tekin" yorumları `site.config.ts` içinde
`testimonials.enabled: false` ile gizlendi (metinler silinmedi).

**Gerekçe:** Yorumlarda şirket adı yok, fotoğraf yerine varsayılan avatar kullanılıyor. Bu örüntü
tipik bir tema yer tutucusudur. Gerçek değillerse yanıltıcı reklam riski taşır. Gerçekse tek satırla açılır.

## K5 — "Rakamlarla MOBVEND" gösterilir, doğrulama listesine alındı

**Karar:** 3000+ aktif cihaz / 3M+ işlem / 300K+ stok ürünü, telemetri durağında gösterilir
(`stats.enabled: true`).

**Gerekçe:** Bunlar şirketin kendi yayındaki iddiasıdır; uydurma değildir. Panelde haftalık ~122 bin
başarılı işlem görünmesi 3M+ işlem iddiasını destekler.

**Uyarı:** Aynı panel görüntüsünde "Otomat Bağlantı Durumları: Total 396" yazıyor. Bu, 3000+ cihaz
iddiasıyla çelişebilir (görüntü tek bir müşteri alanına filtrelenmiş olabilir). Sahibi doğrulamalı.
Doğrulanamazsa `stats.enabled: false` yapın.

## K6 — Lisansı belirsiz ikonlar yerine Lucide

**Karar:** "Uygulama alanları" ikonları (`application-*.webp`) kopyalanmadı. Yerine Lucide ikonları
(ISC lisansı) kullanıldı.

**Gerekçe:** Bu ikonlar Flaticon tarzı çizgi ikonlar; kaynak ve lisans belirsiz (Flaticon ücretsiz
lisansı atıf ister). Lucide zaten projede bağımlılık.

## K7 — Üçüncü taraf ürün fotoğrafları ana sayfada kullanılmadı

**Karar:** `vend-4-1.webp` (Baixue/Jetinno otomatları) ve stok fotoğraflar 3D ana sayfada kullanılmadı.
Otomat ve terminal prosedürel olarak modellendi. Hakkımızda ve Çözümler sayfalarındaki mevcut fotoğraflar
korunur (kaynak sitede yayında olan sahip varlıklarıdır), ancak lisansları `README.md` içinde
"teyit edilmeli" olarak listelendi.

## K8 — Yayın hedefi: iki yol da desteklenir, varsayılan self-host

> **Geçersiz — K19 ile değiştirildi** (site sahibi yalnızca GitHub Pages istedi).

**Karar:** `output: "standalone"` korunur (mevcut PM2 + nginx altyapısı bozulmasın). README, Vercel
kurulumunu da anlatır.

**Not:** İletişim formundaki hız sınırı süreç belleğinde tutulur. Vercel'de her sunucusuz örnek kendi
belleğini tutar, bu yüzden sınır "en iyi çaba" düzeyine düşer. README'de belirtildi.

## K9 — Kaydırma: yerel tarayıcı kaydırması + sabit tuval (ScrollControls kullanılmadı)

**Karar:** drei `ScrollControls` yerine sayfanın kendi kaydırması kullanılır. Metinler normal HTML
bölümleri olarak sunucuda render edilir. Tuval (`<canvas>`) sabit arka plandır, kamera bölümlerin
ekrandaki konumundan hesaplanan ilerlemeye göre hareket eder. GSAP de eklenmedi.

**Gerekçe:**
- `ScrollControls` kendi kaydırma kabını ve HTML'ini oluşturur. Bu SEO'yu, klavye gezinmesini, çapa
  bağlantılarını (`#iletisim`) ve ekran okuyucuları zayıflatır.
- Yerel kaydırma, `prefers-reduced-motion` ve JS'siz/WebGL'siz yedekle doğal olarak uyumludur.
- GSAP ScrollTrigger yerine ~80 satırlık kendi kaydırma deposu yeterli; gereksiz paket eklenmedi.

## K10 — Metin içerikleri korunur, bariz tutarsızlıklar düzeltilmez ama listelenir

**Karar:** Teknik iddialar (53x53 mm, ATEX, "PCI 6.x" ile "PCI PTS 6.x", "nakit entegrasyonu",
"İstanbulkart", "hızlı müdahale garantisi") kaynak sitedeki gibi korunur ve **sahibine doğrulatılmak
üzere** aşağıda listelenir. Anlamı değiştirecek bir düzeltmeyi site sahibi adına yapmak uygun değildir.

İstisna: Ana sayfadaki durak metinleri, HTML katmanına sığması için kısaltıldı (anlam korunarak).
Tam metinler alt sayfalarda (Çözümler, Hakkımızda, SSS) aynen duruyor.

## K11 — 3D sahnelerde gerçek veri ya da marka yok; her şey temsilîdir

Raporlama durağındaki 24 çubuk, panelin "Saatlik Satış Dağılımı" grafiğinin yalnızca **biçimini** taşır
(normalize; ekranda rakam yok). Halka grafik oranları (86/9/5), telemetri bulutundaki nokta sayısı ve
pembe "arıza" noktaları (%2,5) tamamen görseldir. Bu yüzden Raporlama metninde "3D grafikler temsilîdir;
gerçek veri içermez." notu var. Entegrasyon durağındaki 5 otomat silüeti hiçbir markanın ürününü
taklit etmez (farklı oranlarda kutular); marka logoları yalnızca HTML'de, eski sitedekiyle aynı biçimde.

## K12 — ESLint `react-hooks/immutability` kuralı yalnızca `src/components/three/**` için kapalı

R3F'te malzeme, kamera ve InstancedMesh nesneleri her karede `useFrame` içinde doğrudan değiştirilir
(R3F'in resmî önerisi; React durumu kullanmak her karede yeniden render demektir). React Compiler kuralı
bunu React durumu sanıyor. Kural başka hiçbir klasörde kapatılmadı. Gerçek bir render yan etkisi
(ReportsStop'ta render sırasında değişken artırma) kapatmak yerine kodda düzeltildi.

## K13 — Alt sayfalar yeniden yazılmadı, yeni dile taşındı

> **Geçersiz:** K21 ile alt sayfaların yerleşimi de yeniden düzenlendi (metinler aynı).

Çözümler / Hakkımızda / SSS / İletişim / Blog / yasal sayfaların yerleşimi eski siteyle aynı; renk
belirteçleri, koyu sayfa başlığı (PageHero), butonlar ve kartlar yeni sistemden geliyor. Çözümler ve
Hakkımızda metinleri artık `site.config.ts`'den okunuyor. Çözümler'deki 4 özellik kartının ikonları
anlamla eşleşecek şekilde değişti (eski: roket/katman/grafik/şimşek → yeni: kutu/NFC/kalkan/yenile).
Eski pembe/mor sabit renkler (e-posta şablonu, harita işareti gölgesi, blog ve Hakkımızda CTA
parlamaları) yeni paletle değiştirildi.

## K14 — Blog görselleri

`otomat-telemetrisi-nedir` yazısının kapağı panel ekran görüntüsüydü (müşteri verisi içeriyor, K3).
Kapak `home-slide-2.webp` (stok fotoğraf, A9) ve yazı içi şekil kırpılmış saatlik dağılım grafiği oldu;
şekil alt yazısı yeni görsele göre güncellendi.

## K15 — Mobilde 3D arka planda kalır

> **Geçersiz:** K21 ile mobilde 3D, her bölümün başındaki pencerede görünür; metin kartı yoktur.

Telefon dikey ekranında metin kartları ekranın tamamına yakınını kaplıyor; 3D, kart kenarlarında ve
kartlar arası geçişlerde görünür. Kartları küçültmek metni okunamaz hale getireceği için metin önceliklendi.
Mobil kameralar (`mobilePosition/mobileTarget`) nesneleri kartların üstünde kalan alana yerleştirir;
İletişim'de 3D logoya yer açmak için mobilde metnin üstüne 24svh boşluk eklendi.

## K16 — Bilinen ve bilerek bırakılan uyarı

Konsolda tek uyarı: `THREE.Clock: This module has been deprecated`. three r0.187'nin, R3F 9.8'in
içeriden kullandığı sınıf için verdiği uyarıdır; bizim kodumuzdan gelmez, işlevi etkilemez. R3F
`THREE.Timer`'a geçtiğinde kendiliğinden kaybolur.

## K17 — Stok durağı yeniden tasarlandı (geri bildirim üzerine)

İlk sürüm (kameraya dik duran 6×4 spiral ızgarası) "kalitesiz" bulundu; nedeni doğruydu: spiraller
uçtan görünüyor, ürünler üst üste biniyor, ortada bir otomat gövdesi yoktu. Yeni sürüm
(`components/three/parts/SpiralMachine.tsx`) zemine basan, 3/4 açıdan görülen bir spiralli otomattır:
ışıklı üst pano (M işareti, metin yok), cam ve yansımaları, 5 raf × 5 krom helezon, rafta farklı ürün
biçimleri (şişe, kutu içecek, kutu, paket, cips; marka/yazı yok, yalnızca renk ve soyut etiket deseni),
fiyat rayı + şerit başına durum LED'i, ürün altı temas gölgeleri, ödeme terminali, tuş takımı ve
şeritlerin doluluğunu canlı gösteren kolon ekranı. Model tamamen kodla üretilir (ek dosya 0 KB);
~180 örnekli ürün parçası 15 civarı çizim çağrısıyla çizilir. Nokta ışık **bilerek kullanılmadı**:
durak gizlenip göründükçe ışık sayısı değişir ve sahnedeki tüm malzemeler yeniden derlenir (takılma).
İç aydınlatma bunun yerine ışıklı arka duvar dokusu ve LED şeritleriyle taklit edilir.

---

## K18 — Ana otomat ve entegrasyon otomatları aynı modelden türetildi (geri bildirim üzerine)

**Karar:** Stok durağında beğenilen `SpiralMachine`, ölçü/raf/renk/davranış alan bir `MachineSpec` ile genelleştirildi. `STOCK_SPEC` stok durağı (görünüm değişmedi), `HERO_SPEC` giriş/ödeme/entegrasyon otomatı, `parts/BrandMachines.tsx` içindeki dört spec + iki özel model (kahve, masaüstü) entegrasyon sırası için kullanılır.

**Gerekçe:** Tek model = tek kalite seviyesi; eski `VendingMachine` ve kutu silüetler stok otomatının yanında kaba kalıyordu.

**Ayrıntılar:**
- Ana otomat 1,25 × 2,2 × 0,85 m; ürünler gerçek boyutun %65'i (5 raf × 4 şerit). Terminal yüksekliği değişmedi (1,32 m); x konumu 0,34 → 0,455 oldu, ödeme kamerası ve `anchors.terminal` buna göre kaydırıldı. `MACHINE.terminal` / `MACHINE.board` artık spec'ten hesaplanıyor.
- Satış döngüsü 3,2 sn, ödeme durağındaki telefon dokunuşuyla eş zamanlı (terminal onayı → spiral döner → ürün düşer); yalnızca ödeme durağına yaklaşınca başlar (`getActivity`). Ana otomatta stok uyarısı (kritik şerit) yok; o anlatı stok durağına ait.
- Röntgen (entegrasyon): gövde %12 opaklığa iner, kenar çizgileri ve kolondaki kontrol kartı görünür; MDB hattı terminalden bu karta gider.
- Entegrasyon otomatları: dar atıştırmalık (gümüş/kırmızı), kahve (spiral yok, bardak bölmesi), geniş çift gövde (antrasit/turuncu), dolap üstü masaüstü (mor), kombi (beyaz/yeşil). **Hiçbiri gerçek bir markanın tasarımını taklit etmez, panolarında logo/yazı yoktur** (MOBVEND logosu da yok; üçüncü taraf otomatları temsil ederler). Ortak öğe MOBVEND terminali; veri hatları her birinin terminalinden başlar.
- Arka plandaki otomatlar `lite` çizilir: şişe kapağı/paket dikişi, temas gölgesi, cam yansıması ve tuş takımı yok; ürünler yalnızca bir kez yerleştirilir (kare başına maliyet yok).
- Entegrasyon kamerası değişti (masaüstü `[2.2, 4.2, 7.2] → [2.2, 1.0, -3]`, mobil `[-1.0, 4.8, 10.2] → [-1.1, 0.2, -3]`): eski açıda saydam ana otomat arkadaki sıranın çoğunu kapatıyordu.

**Bilinen ödünler:** Masaüstünde en soldaki atıştırmalık otomatı kadrajın kenarında kırpılıyor. Mobilde metin kartı sahnenin çoğunu örtüyor (K15 ile aynı ilke). Çizim çağrısı sayısı arttı; RTX 3070 Ti'da tüm duraklar ≈145 fps (ekranın yenileme sınırı), orta segment mobilde ölçülmedi.

## K19 — Yayın: yalnızca GitHub Pages (statik çıktı)

**Karar (site sahibinin isteği):** Site ücretsiz olarak GitHub Pages'te, herkese açık depodan yayınlanır. `output: "export"` → `out/`; `.github/workflows/deploy.yml` her `main` push'unda derleyip yayınlar. K8'deki self-host düzeni (standalone, PM2, nginx) kaldırıldı.

**Neden Pages, neden diğerleri değil:** Vercel Hobby ticari kullanıma izin vermiyor; Netlify Free ticari kullanıma izin veriyor ama kredi bitince site ay sonuna kadar duruyor. Site sahibi yalnızca GitHub'ı seçti.

**Değişenler ve ödünler:**
- **İletişim formu:** Server Action + SMTP (nodemailer) statik sitede çalışmaz. Form artık tarayıcıdan Web3Forms'a gönderiyor (`src/app/iletisim/submit.ts`, ücretsiz: ayda 250 mesaj). Doğrulama, honeypot ve "3 saniyeden hızlı gönderim" tuzağı korundu. Hız sınırı artık tarayıcıda (localStorage) tutuluyor; yalnızca kazara tekrarları önler, spam süzgeci Web3Forms'ta. Anahtar `site.contactFormKey` alanında **[DOLDURULACAK]**; boşken form, ziyaretçiye e-posta adresine yazmasını söyler. HTML e-posta şablonu (logolu) kaldırıldı; Web3Forms kendi düz şablonunu kullanır. SMTP'li sürüm kaynak projede (`mobvend`) duruyor; gerekirse oradan geri alınabilir.
- **Yönlendirmeler:** `next.config` redirects statik çıktıda çalışmaz. Kurallar `src/lib/legacy-redirects.json` dosyasında: tam adresler için build sonrası gecikmesiz meta-refresh + canonical sayfaları (Google bunu kalıcı yönlendirme gibi değerlendirir, ama gerçek 301 kadar kesin değildir); kalıplar (`/wp-content/uploads/…`, `/category/…`, `/wp-admin/…`) için 404 sayfasında tarayıcı yönlendirmesi. 404 sayfası HTTP 404 döndüğünden Google bu kalıp yönlendirmelerini **izlemez**; yalnızca ziyaretçiler içindir. `/sitemap_index.xml` ve `/page-sitemap.xml` yönlendirmeleri düştü: Search Console'a yeni `sitemap.xml` gönderilmelidir.
- **Güvenlik başlıkları:** GitHub Pages özel başlık göndermez; `X-Frame-Options`, `Permissions-Policy`, `X-Content-Type-Options` kayboldu. `Referrer-Policy` meta etiketiyle verildi. (Pages zaten HTTPS ve `nosniff` benzeri varsayılanlar sunar; bunu doğrulamadım.)
- **Görseller:** Optimizasyon sunucusu yok; özel yükleyici (`src/lib/image-loader.ts`) dosyayı olduğu gibi verir. Etkisi küçük: görsellerin hepsi WebP, en büyüğü ≈ 85 KB.
- **Alt klasör:** Özel alan adı bağlanana kadar site `kullanici.github.io/<depo>/` altındadır. `NEXT_PUBLIC_BASE_PATH` iş akışında `configure-pages` çıktısından otomatik gelir; `next/link` ve `next/image` öneki kendisi ekler, düz adresler (`<video>`, RSS bağlantısı, .glb) `asset()` ile (`src/lib/base-path.ts`).
- **Kaldırılan paketler:** `nodemailer`, `@types/nodemailer`. Eklenen paket yok (önizleme sunucusu `scripts/serve-static.mjs`, bağımlılıksız).

## K20 — Tasarım skill'leri projeye eklendi (site sahibinin isteği)

**Karar:** Üç Claude Code skill'i `.claude/skills/` altına, değiştirilmeden kopyalandı (kaynak, commit ve lisanslar: `docs/SKILLS.md`): `impeccable` (Apache-2.0), `ui-ux-pro-max` (MIT), `design-taste-frontend` (taste-skill, MIT). Sitenin koduna ve `out/` çıktısına girmezler; yalnızca bu projede çalışan yapay zekâ ajanının tasarım işlerinde kullanılır.

**Bilinçli seçimler:**
- `ui-ux-pro-max` deposunda 7 skill var; yalnızca deponun kendi resmi kurulumunun (`gh skill install … .claude/skills/ui-ux-pro-max`) kurduğu `ui-ux-pro-max` alındı. `design`, `brand`, `slides`, `banner-design`, `design-system`, `ui-styling` alınmadı (çok genel adlar, başka skill'lerle çakışır; `design` dış yapay zekâ servislerine API anahtarıyla bağlanıyor).
- `impeccable` elle kopyalandı: **design hook kurulmadı.** Hook her dosya düzenlemesinde model onayı dışında çalışır ve ilk çalışmada GitHub'dan yerel bir motor ikili dosyası indirir. Kullanıcı isterse `npx impeccable install` ile kendisi kurar. Telemetri proje düzeyinde kapalı (`.impeccable/config.json`).
- `design-taste-frontend` kendi ön bilgisinde (frontmatter) bir **Stop hook'u** taşır: skill etkinken her tur sonunda `node scripts/gate.mjs` çalışır (Chrome ile yerel kontrol). Skill'in parçası olduğu için olduğu gibi bırakıldı.
- 39 MB'lık `design-taste-frontend` (çoğu örnek fotoğraf/bileşen) depoya girer; ESLint ve Tailwind sınıf taraması `.claude/` klasörünü yok sayar (`eslint.config.mjs`, `globals.css` → `@source not`).
- Skill önerileri proje kurallarıyla çelişirse proje kuralları geçerli: `CLAUDE.md` (içerik uydurmama, sabit marka renkleri/fontları, tek yapılandırma, 3D performans, statik site).

## K21 — Baştan tasarım: "Stüdyo" (site sahibinin isteği, 14.12.2026)

**İstek:** "Tasarımı ve renkleri hiç beğenmedim. Profesyonel ve kurumsal tasarım istiyorum. Immersive…"
Renk yönü ve yazı tipi uygulanmadan önce site sahibine soruldu (CLAUDE.md kuralı). Seçilenler:
**"Aydınlık stüdyo"** ve **IBM Plex Sans**. Bu karar **K2'nin (renk), K13'ün (alt sayfalar) ve K15'in
(mobil) yerini alır**; K1 (kamera yolculuğu, 9 durak) ve içerik kararları (K3–K7, K10, K11) aynen geçerlidir.

**Karar:**
- **Renk.** Zemin `paper #F4F5F7`, yüzey beyaz, yazı `ink #0B1426` / `body #46536B`, tek vurgu `primary #0A5BE0`.
  `alert #D21F4C` yalnızca hata/kritik durum; `success`, `warn` yalnızca durum göstergesi. Gece laciverti zemin,
  camgöbeği-mavi gradyanlar, gradyan yazı, parlama (glow) ve cam (backdrop-blur) paneller kaldırıldı.
  Logo dosyaları ve logonun kendi gradyanı değişmedi (üst menü, alt bilgi, kapanıştaki 3D "M").
- **Tipografi.** Outfit + DM Sans → IBM Plex Sans (başlık + metin) ve IBM Plex Mono (etiket, teknik değer,
  telefon/e-posta). Kök yazı boyutu akışkandır (1440 px → 16 px, 2560 px → 18,5 px); tüm ölçek `rem`.
- **Yerleşim.** 12 sütunlu ızgara, sola dayalı başlıklar, kart yerine ince çizgi (hairline). Ana sayfada metin
  kartı yok: metin doğrudan zeminde durur; arkasında zemin rengine eriyen bir "sis" 3D nesnelerle çakışmayı önler.
- **3D sanat yönetimi.** Sahne aydınlık bir ürün stüdyosu: `NeutralToneMapping`, açık ortam ışığı, teknik
  çizim ızgaralı zemin, yumuşak temas gölgeleri. Bloom, vinyet, yıldızlar ve `Effects.tsx` kaldırıldı
  (`@react-three/postprocessing` ve `postprocessing` paketleri de). MOBVEND otomatı ve terminali grafit + vurgu
  mavisi; üçüncü taraf otomatlar ve uygulama alanı modelleri tek ton "kil" modeldir, üzerlerindeki tek renk
  MOBVEND terminalidir (mesaj: "cihazınız ne olursa olsun, renkli olan bizim katkımız"). 3D malzeme renkleri
  `theme.scene` içindedir.
- **Alt sayfalar.** Çözümler, Hakkımızda, SSS, İletişim, Blog (liste + yazı), yasal sayfalar ve 404 aynı dille
  yeniden düzenlendi: aydınlık sayfa başlığı, ince çizgili listeler/tablolar, tek buton çifti (dolu + çizgili).
  Metinlerin hiçbiri değişmedi. Harita önizlemesi ve form alanları tema renklerini kullanır.
- **Mobil.** Telefonda ve dikey ekranlarda 3D, her bölümün başındaki pencerede (ekran yüksekliğinin %46'sı)
  görünür; metin altında, düz zeminde durur. Kaydırma eşlemesi durağı bu pencerenin ortasına sabitler
  (`data-stop-window`, `scroll-store.ts`). "Yan yana" yerleşim yalnızca ekran ≥ 64rem genişlikte **ve** yatayken
  devreye girer; CSS (`wide:` varyantı) ve kameralar (`Experience.tsx` → `WIDE`) aynı koşula bakar.
- **Kaldırılanlar.** Alt bilgideki dev yazı işareti (`FooterWordmark`), ana sayfa üstündeki ilerleme çubuğu,
  ödeme durağında terminalin çevresinde dönen diskler, WhatsApp yeşili (düğmeler mürekkep/çizgili).

**Erişilebilirlik (kontrastlar hesaplandı, WCAG 2.x):** body/paper 7,10 · muted/paper 4,93 · muted/sunken 4,55 ·
primary/paper 5,37 · beyaz/primary 5,86 · alert/beyaz 5,20 · beyaz/success 4,92 · primaryOnDark/ink 8,50.
`warn #C7861A` beyazda 3,06:1 olduğu için **metin rengi olarak kullanılmaz** (yalnızca 3D stok göstergesi).
Form alanı çerçevesi `ink %50` (beyazda ≈ 3,5:1).

**Skill'ler.** `impeccable`, `ui-ux-pro-max`, `design-taste-frontend` başvuru ölçütü olarak kullanıldı; tam
boru hatları çalıştırılmadı. Bilinçli sapma: bölüm başlıklarının üstündeki modül adı etiketleri korundu
(skill'ler "eyebrow" etiketlerini şablon işareti sayar; burada ürün modülünün adını taşıdıkları için bilgi verirler).

**Geri alma:** Renkler `site.config.ts` → `theme.colors` / `theme.scene`; fontlar `src/app/layout.tsx`.
Önceki görünümün tamamı `20a45b3` commit'indedir.

## K22 — Tek sayfa + "Sinema": ana sayfa baştan tasarlandı (site sahibinin isteği, 15.12.2026)

**İstek:** "Tüm projem tek bir sayfada olacak. Yalnızca Blog sayfası harici bir sayfada olacak. Blog sayfasında
tasarım çalışması yapma. En son anasayfa tasarımını beğenirsem blog sayfa tasarımını da ona uygularız. Şimdi
tasarımı gösterdiğim web sitesi gibi yeniden tasarla." Gösterilen site: ysuriadesign.co. O siteden yalnızca
**ilkeler** alındı (koyu sinematik sahne, ekranda sabit duran metin, uzun kaydırma, hiç tam durmayan kamera,
sahneleri bağlayan tek hat, en aza indirilmiş çerçeve); görsel, kod, metin ya da varlık kopyalanmadı.

Bu karar **ana sayfa için K21'in (Stüdyo) ve K15'in (mobil), alt sayfalar için K13'ün yerini alır.**
Blog (liste + yazılar) ve 404 sayfası K21'de kalır: tasarımlarına dokunulmadı, yalnızca bağlantı adresleri güncellendi.
K1 (9 duraklı kamera yolculuğu) ve içerik kararları (K3–K7, K10, K11) aynen geçerlidir.

**Sorulmadan verilen kararlar.** CLAUDE.md "yeni palet/font uygulanmadan önce kullanıcıya sorulur" der. İstek
"gösterdiğim site gibi" olduğu için koyu görünüm yetki sayıldı; ayrıntılar sorulmadan seçildi. Hepsi
`site.config.ts` içinde tek yerden değişir, site sahibinin onayı beklenir (A15):
- **Palet `theme.cine`:** zemin `#05070B` (siyaha yakın), yüzey `#0C1017`, yazı `#F1EFEA` (sıcak kırık beyaz) /
  `#B7BCC6` / `#8E95A3`, **tek** vurgu `#3D8BFF` (logonun mavisi; koyu zeminde okunması için K21'deki
  `#0A5BE0`'dan bir kademe açık). Referans sitenin renkleri alınmadı.
- **Yazı tipi:** IBM Plex Sans + IBM Plex Mono korundu (K21'de site sahibi seçmişti).
- **3D'de parlama (bloom) geri geldi.** K21 kaldırmıştı; koyu sahnede ışıklı hatlar onsuz düz görünür. Yeni paket
  eklenmedi: `three` ile gelen `three/examples/jsm/postprocessing` (EffectComposer, UnrealBloomPass, OutputPass)
  kullanıldı. Yalnızca yüksek seviye cihazlarda ve "hareketi azalt" kapalıyken çalışır.

**Karar — yapı:**
- **Rotalar.** `/cozumler`, `/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/cerez-politikasi`
  kaldırıldı. Kalan adresler: `/`, `/blog/`, `/blog/<yazı>/`, `/blog/feed.xml`. Kök `layout.tsx` artık yalnızca
  `<html>/<body>`, fontlar, renk değişkenleri ve yapısal veriyi taşır; üst menü + alt bilgi `SiteShell` içindedir ve
  blog (`app/blog/layout.tsx`) ile 404 tarafından kullanılır. Ana sayfa kendi çerçevesini kurar. Route group kullanılmadı.
- **Paneller.** Kaldırılan altı sayfanın içeriği ana sayfada **tam ekran panel** olarak durur
  (`components/home/panels/`, metinler aynen taşındı). HTML sunucuda üretilir (arama motoru ve JS'siz tarayıcı okur);
  JS varken katman olarak açılır. Adres çubuğundaki çapa paneli belirler: `/#cozumler`, `/#hakkimizda`, `/#sss`,
  `/#iletisim`, `/#gizlilik-politikasi`, `/#cerez-politikasi` doğrudan açılır, tarayıcının Geri tuşu ve Esc kapatır,
  odak panele taşınır ve geri döner, arkadaki içerik `inert` olur, panel açıkken 3D çizimi durur
  (`components/home/Overlays.tsx`). Panel kimlikleri: `site.config.ts → panels`.
- **Eski adresler.** Altı eski adres, build sırasında üretilen anında yönlendirme sayfalarıyla ilgili panele gider
  (`src/lib/legacy-redirects.json`, `scripts/legacy-redirects.mjs`; canonical çapasız yazılır).
- **İki düzen.** `<html data-stage>` belirler (ilk boyamadan önce kök layout'taki satır içi betik yazar):
  `on` = **sahne** (WebGL var): her bölüm uzun bir kaydırma payıdır (`world.track.span`, ekran yüksekliğinin %210'u),
  metin ekranda sabit durur. `off` = **akış** (WebGL yok): aynı bölümler alt alta, düz koyu zeminde. Öznitelik yoksa
  (JS yok) akış düzeni + paneller sayfanın sonunda düz bölümler.

**Karar — görünüm ve hareket:**
- **Metin sahnesi.** Dokuz bölümün metni aynı yerde (sol alt) üst üste sabit durur; yalnızca kamera o durağa
  vardığında görünür (`world.track.show`), duraklar arasında ekranda metin olmaz. Başlık harf harf, bulanıktan nete
  girer (`home/Split.tsx`); çıkış hızlı ve topludur. Bölüm başına: numara + modül adı, başlık, tek paragraf, kısa
  etiketler, en çok iki eylem. Ek bilgiler (logolar, teknik değerler, rakamlar) sağ alttaki dar sütundadır.
- **Çerçeve.** Sol üst logo · üst orta sayaç (`03 / 09` + bölüm adı) · sağ üst sayfa bağlantıları + telefon ·
  sağ kenarda ilerleme çizgisi ve bölüm işaretleri · girişte "kaydırarak keşfedin" işareti. Yüzen WhatsApp düğmesi
  ana sayfada yok (üst çubukta). Fare ile özel imleç (nokta + halka); panellerde ve formlarda sistem imleci.
- **Kaydırma eşlemesi** (`three/scroll-store.ts`). Bölüm aralığının başında ve sonunda kamera durakta dinlenir
  (`hold`) ama hiç tam durmaz (`creep`), ortada bir sonraki durağa süzülür. Kamera, metin, sayaç ve çizgi aynı
  sönümlenmiş değeri okur (`damp`): hepsi aynı anda varır. Tarayıcının kendi kaydırması kullanılır (K9 geçerli).
- **3D sanat yönetimi.** Koyu boşluk, ACES ton eşleme, durak başına renk tonu / sis / pozlama (`world.looks`),
  kameranın yolu boyunca toz zerreleri, parlayan veri hattı ("iplik", `parts/DataRail.tsx`), mercek "nefesi"
  (durakta dar, yolda geniş açı: `world.lens`), sönümlü fare paralaksı. 3D renkleri arayüz paletinden bağımsızdır
  (`theme.scene`). Kameralar metnin sol altta durmasına göre yeniden kadrajlandı (entegrasyon, raporlama, platform,
  uygulama alanları; telefonda ödeme ve raporlama).
- **Telefon / dikey ekran.** Metin ekranın alt yarısında, 3D üstünde; etiketler tek satırda yana kayar; ek
  bilgiler "Ayrıntılar" düğmesiyle alttan açılan sayfadadır; sayfa bağlantıları ve bölüm listesi tam ekran menüdedir.
- **Yükleme ekranı.** Gerçek adımlara bağlı ilerler (3D kodu indi → sahne kuruldu → gölgelendiriciler derlendi).
  Sahne 9 sn içinde hazır olmazsa ekran yine kalkar ve metin görünür.

**Erişilebilirlik.** Kontrastlar hesaplandı (WCAG 2.x): ink/paper 17,54 · body/paper 10,58 · muted/paper 6,70 ·
primary/paper 6,08 · body/surface 10,00 · muted/surface 6,33. Dolu düğmede yazı zemin rengidir (6,08:1); beyaz
yazı 3,31:1 olduğu için kullanılmaz. Görünmeyen bölüm metinleri erişilebilirlik ağacında kalır; Tab ile başka
bir bölümün bağlantısına gelinirse sayfa o bölüme kaydırılır. "Hareketi azalt": kamera en yakın durağa atlar,
metin kaymadan/bulanmadan belirir, özel imleç ve parlama kapalıdır.

**Bilerek kabul edilen bedeller:**
- **SEO.** Altı ayrı sayfa tek adreste toplandı: her birinin kendi `<title>`, açıklama ve canonical'ı artık yok;
  "otomat ödeme sistemi SSS" gibi aramalarda ayrı sayfa olarak sıralanamazlar. Arama motorları çapayı (`#…`) ayrı
  sayfa saymaz. GitHub Pages'te 301 olmadığı için eski adresler meta-refresh ile yönlenir (K19); bu, 301 kadar
  güçlü bir sinyal değildir. Panellerin içeriği HTML'de durur ama açılışta görünmez; arama motorları görünmeyen
  içeriğe daha az ağırlık verebilir. Hukuki metinlerin kendi adresi yoktur (bağlantı: `/#gizlilik-politikasi`).
- **Uzunluk.** Sahne modunda sayfa ≈ 18 ekran yüksekliğindedir; sona (iletişim) kaydırarak varmak zaman alır.
  Bu yüzden iletişim her an erişilebilir tutuldu (üst çubuk, her bölümdeki eylemler, sağ kenardaki işaretler).
- **Kaydırma çubuğu** sahne modunda gizlidir; konumu sağ kenardaki çizgi gösterir.
- **Ana sayfa HTML'i** büyüdü (altı panelin içeriğini taşır: 305 KB ham / 53 KB gzip, 15.12.2026 derlemesi).

**Taşınan / silinen dosyalar.** `app/{cozumler,hakkimizda,sss,iletisim,gizlilik-politikasi,cerez-politikasi}` silindi;
iletişim formu `components/contact/` altına taşındı; `home/HomeStops.tsx` ve `home/StopNav.tsx` yerine
`home/{Chapters,Chrome,Overlays,StageController,StageDetails,Split,Loader,Cursor}.tsx` ve `home/panels/*` yazıldı.
3D'de `Effects.tsx`, `ui-store.ts`, `parts/Dust.tsx` eklendi; `CameraRig`, `Experience`, `scroll-store`,
`palette`, `Backdrop`, `FlowLine` yeniden yazıldı. `maath` artık doğrudan kullanılmıyor (drei bağımlılığı olarak duruyor).

**Doğrulama (15.12.2026).** `npm run typecheck`, `npm run lint`, `npm run build` hatasız. Chrome'da statik
çıktı üzerinde: 9 durak, 6 panel (tıklama, doğrudan adres, Esc, Geri), menü, "Ayrıntılar" sayfası, blogdan panele
geçiş, akış düzeni (benzetimle), 1705×1276 masaüstü ile 390×844 ve 768×900 çerçeveler. Konsolda hata yok (tek uyarı:
K16'daki `THREE.Clock`). Baştan sona kaydırmada ortalama 143 kare/sn (144 Hz ekran, masaüstü ekran kartı).
**Ölçülmeyenler:** gerçek telefon/tablet, Safari ve Firefox, ekran okuyucu, "hareketi azalt" açıkken görünüm.

**Geri alma.** Önceki durumun tamamı `1c61a74` commit'indedir. Yalnızca renk için `theme.cine`; parlama için
`world.effects.enabled: false`; kaydırma uzunluğu için `world.track.span`.

## K23 — Raporlama grafiği gerçek 3B bir nesneye dönüştü (site sahibinin isteği, 15.12.2026)

**İstek:** "Şeffaf ve Detaylı Finansal Raporlama kısmındaki grafiği 3 boyutlu, profesyonel ve gerçekçi yap."

**Sorun:** Eski grafik kameraya tam karşıdan bakan düz bir panonun önündeki ince çubuklardı; üçüncü boyutu
olmasına rağmen ekranda 2B bir pano gibi okunuyordu.

**Yapılan (`src/components/three/stops/ReportsStop.tsx`):**

- **Kaide.** Yerde duran saten metal bir gövde, üstü siyah cam. Camın gölgelendiricisi her piksel için bakış
  ışınını camdan yansıtıp sütunlarla kesişimini hesaplar (ışın–kutu): sütunların cama düşen, yükseldikçe sönen
  yansıması; tabanlarından cama sızan ışık; cama kazınmış ölçek (6 saatlik bölmeler, her saat için kısa işaret).
  İkinci bir çizim geçişi, yansıma dokusu ya da stencil yoktur — tek düzlem, tek çizim çağrısı. Piksel başına
  24 sütunun hepsi denenmez: ışının sütun sırasından geçtiği x aralığındaki sütunlar denenir (çoğu pikselde 1–2).
  Yalnızca sütunlar yansır (halka, levha ve ölçek çizgileri yansımaz — bilinçli sadeleştirme).
- **Sütunlar.** 24 saat = 24 sütun (K11: yalnızca biçim, rakam yok). Kenarları yuvarlatılmış bloklar; tek geometri,
  tek çizim çağrısı. Yükseklik ölçeklemeyle değil, köşe gölgelendiricisinde üst yarının taşınmasıyla verilir →
  köşe yuvarlağı her boyda aynı kalır. Renk yüksekliğe göre koyu maviden buz mavisine geçer; blok içeriden ışır,
  yan yüzde daha az (yüzler ayrışır), üst yüz ışıklı kapaktır ve sütun yükseldikçe parlar.
- **Eğilim.** Sütunların arkasında, tepesi yoğun tabanı saydam bir levha (alan grafiği) ve üstünde ışıyan çizgi.
- **Halka grafik.** Kalınlığı ve pahı olan gerçek halka dilimleri (ExtrudeGeometry); uyarı dilimi hafifçe dışarıda.
- **Ölçek kafesi.** Arka ve uzak yan duvarda ince kılavuz çizgileri, sol direkte değer işaretleri (rakam yok).
- **Yön.** Grafik kameraya tam karşıdan değil, dörtte üç açıyla durur (`world.facing.chart`); kamera ~25°
  yukarıdan bakar. Ön, yan ve üst yüzler birlikte görünür.
- **İplik.** Veri hattı grafiğin sol arka köşesine iner, kaidenin **arkasına** dalar, sağ arka köşeden çıkıp
  platforma yükselir; cama yalnızca ışığı vurur. (İlk denemede grafiğin üstünden geçiyordu: sütunlardan daha
  parlak bir "kement" oluşturup dikkati grafikten çalıyordu.)

**Kadraj kuralı.** Raporlama kamerasının bakış ekseni kaidenin sol ön köşesinden geçer → grafik her en-boy
oranında ekranın **sağ yarısında** kalır; sol yarı metnindir. Metnin ve yan sütunun gerçek sınırları
1280×720, 1366×768, 1440×900, 1536×864, 1920×1080 ve 2558×1276 için ölçüldü; görüntü 2558×1276, 1280×720,
1024×768, 390×844 ve 820×1180 ölçülerinde kontrol edildi. 4:3 ekranlarda (1024×768) kaidenin sağ ön köşesi
ekran dışına taşar; sütunların tamamı görünür.

**Bu iş sırasında bulunan ve düzeltilen eski hata.** `Experience.tsx` içindeki
`<PerformanceMonitor flipflops={3} onFallback={…low} />` hızlı cihazları ~10 sn sonra haksız yere "low"
seviyesine düşürüyordu: drei, kare hızının **iyi** olduğu her ölçüm turunu da bir "değişim" sayıyor (4. turda
`onFallback`). Sonuç: ışıma (bloom) her güçlü cihazda yaklaşık 10 sn sonra kapanıyor, o an malzemeler yeniden
derlendiği için tek seferlik ~145 ms takılma oluyordu. `flipflops` ve `onFallback` kaldırıldı; seviye artık
yalnızca kare hızı gerçekten düşünce (`onDecline`) iner. Bu hata K22 öncesindeki sürümde de vardı.

**Ölçüm (144 Hz ekran, masaüstü ekran kartı, 2558×1276, DPR 1):** giriş, stok ve raporlama duraklarında
144 kare/sn, en kötü kare 7,1 ms; 25 sn sonra ışıma hâlâ açık. Gerçek telefonda ölçülmedi.

**Bedel / açık uçlar:** Grafik hâlâ temsilîdir (K11). Yeni renk eklenmedi (`theme.scene`). Işımasız (düşük
seviye) görünüm ayrıca derlenip kontrol edildi. "Hareketi azalt" modu ve gerçek telefon denenmedi.

## K24 — Arka plan canlandı: semboller, veri izleri, canlı ızgara, ufuk perdesi (site sahibinin isteği, 15.12.2026)

**İstek:** "Arka plan çok stabil ve çok sakin. Biraz daha efekt ve sembol tarzı özel 3 boyutlu tasarımlar ve
efektler ekler misin?"

**Tespit:** K22'de arka planda hareket eden yalnızca toz zerreleri ve veri hattındaki paketlerdi; durakta
dinlenirken ekranın büyük bölümü (özellikle üst yarı) siyah ve hareketsizdi.

**Eklenen dört katman** (hepsi kodla çizilir; model, doku, ikon seti ya da yeni paket yok; renkler `theme.scene`):

1. **Semboller** (`parts/Glyphs.tsx`, `parts/glyph-shapes.ts`). Boşlukta süzülen "hayalet cam" 3B biçimler;
   12 tür: ödeme kartı, temassız dalga, karekod (5×5 modül, okutulamaz), kalkan + onay, madeni para (işaretsiz),
   içecek kutusu, bantlı koli, altıgen somun, kablosuz yayları, sinyal çubukları, harita iğnesi, sütun grafik.
   Hiçbirinde yazı ya da rakam yoktur. Her durağın kendi takımı vardır (ör. ödeme: dalga, kart, karekod, kalkan,
   para; telemetri: kablosuz, sinyal, iğne, somun); kamera durağa yaklaşırken semboller büyüyerek belirir,
   uzaklaşırken söner. Görünüm Fresnel'dir (yüzey kameraya dönükken neredeyse görünmez, kenarlarda ışır),
   toplamalı karışım kullanılır. Dönüş/salınım/süzülme köşe gölgelendiricisinde hesaplanır; tür başına tek çizim
   çağrısı (en çok 12), görünmeyen semboller sıfır boyuta çekilir.
2. **Veri izleri** (`parts/Streaks.tsx`). Uzakta, yolculuk yönünde akan ince ışık çizgileri (başı parlak, kuyruğu
   sönen). Tek çizim çağrısı; konum gölgelendiricide zamandan hesaplanır.
3. **Canlı ızgara** (`parts/Backdrop.tsx` → `GridFloor`). 5 m çizgilerinin yarısında ışık darbeleri akar; 7 sn'de
   bir, o durağın asıl nesnesinden zemine bir halka yayılır (cihazın "sinyali") ve geçtiği yerde çizgileri parlatır.
4. **Ufuk perdesi** (`parts/Aurora.tsx`). Dünyanın ~100 m ötesinde, eteği dalgalanan, yukarı doğru sönen, ince
   dikey lifli soluk ışık perdesi. Tek çizim çağrısı, doku yok. Yalnızca "high" seviyede.

Ayrıca toz zerreleri ağır ağır göz kırpar (`parts/Dust.tsx`).

**Ayar:** `site.config.ts → world.ambience = { glyphs, streaks, grid, aurora }` — katman başına güç
(1 = varsayılan, 0 = kapalı, hiç çizilmez). Sayılar `quality.ts → BUDGET`.

**Kural: arka plan, metnin ve durağın asıl nesnesinin üstüne binmez** (`parts/stage-layout.ts`). İlk denemede
semboller yalnızca dünyadaki uzaklıklara göre yerleştirilmişti; sonuç kalabalıktı: giriş ekranında yaklaşık 14 sembol üst
üste biniyor, otomatın tepesine "oturan" kutular ve grafiğin yanında ikinci bir küçük grafik oluşuyordu.
Yerleşim bu yüzden **ekran uzayında** yapılır: her durağın kamerası için metin sahnesinin bölgeleri
(`SCREEN.zones`: sol alt başlık + metin, sağ alt yan bilgi, üst çubuk — K23'te ölçülen kutulardan) ve o durağın
asıl nesnesinin ekrandaki diski (`SUBJECT`) yasaktır; semboller birbirine de ekranda değmez. Veri izlerinin
şeritleri aynı kurallardan geçer. Izgaradaki darbe ve halka, metin bölgelerinde %85 kısılır (küçük yazının
arkasından parlak çizgi geçmez). Koşullar sıkıdır: yer kalmayan durakta takım eksik kalır (geniş ekranda durak
başına 3–6, toplam 46/54; dikey ekranda giriş ve ödeme duraklarında 1'er sembol — otomat ekranın enini doldurur).

**Bu iş sırasında bulunan hata (düzeltildi).** Sembol gölgelendiricisindeki `pow(1.0 - facing, 2.4)` ifadesinde
`facing` yuvarlama hatasıyla 1'i aşınca taban eksiye düşüyor, `pow` tanımsız (NaN) dönüyordu. Işıma (bloom)
bulanıklaştırma geçişlerinde bu tek pikseli yaydığı için ekranın büyük bölümü boş çiziliyordu.
`facing` 0–1 aralığına sıkıştırıldı; aynı risk taşıyan diğer `pow`/`smoothstep` çağrıları da gözden geçirildi.
**Ders:** HDR (yarım kayan nokta) hedefe çizen her gölgelendiricide `pow` tabanı ve `normalize` girdisi korunmalı.

**Erişilebilirlik ve seviye.** "Hareketi azalt": izler hiç çizilmez; semboller, ızgara ve perde yerinde durur
(durak değişince semboller yine değişir). Düşük seviye: durak başına 3 sembol, 10 iz, perde yok. WebGL yoksa
hiçbiri yoktur (mevcut yedek). Her iki yol da cihaz bilgisi geçersiz kılınarak çalıştırılıp görüldü.

**Ölçüm (144 Hz ekran, masaüstü ekran kartı, 2558×1220, DPR 1):** giriş, telemetri, raporlama, platform ve
iletişim duraklarında ve aralarındaki geçişte 144 kare/sn, en kötü kare 7,1 ms. Bu değer ekranın yenileme hızına
dayanmış durumdadır: zayıf donanımdaki payı **göstermez**. Maliyet artışı: en çok +14 çizim çağrısı ve ızgara
ile perdede piksel başına birkaç gürültü hesabı. Görüntü 2558×1220, 1280×720 ve 390×844 ölçülerinde kontrol edildi.

**Bedel / açık uçlar:**

- Daha fazla hareket, daha fazla dikkat dağıtma riskidir: B2B bir sitede asıl iş metni okutmaktır. Kurallar bunu
  sınırlar ama sıfırlamaz; fazla gelirse `world.ambience` ile katman katman kısılır ya da kapatılır.
- Semboller durak kamerasına göre yerleştirilir; çok dar (4:3) ya da çok geniş ekranlarda metin kutuları kaydığı
  için bir sembol metnin kenarına yaklaşabilir. Duraklar arası geçişte semboller ekranın her yerinden geçebilir.
- Gerçek telefon, tümleşik ekran kartlı dizüstü, Safari ve Firefox denenmedi.

## K25 — Geçişler filme döndü: kamera arabası, hareket bulanıklığı, hız izleri, sinema şeritleri (site sahibinin isteği, 15.12.2026)

**İstek:** "Scroll ile kaydırdığım zaman ekran akış geçişlerinde biraz ekranda effect olsun. Akıcı video izliyor
gibi hisetmeliyim."

**Tespit (ölçüldü).** "Video gibi" olmamasının asıl nedeni efekt eksikliği değil, kameranın hareket biçimiydi.
Fare tekerleği kaydırmayı adım adım bildirir; K22'deki izleyici (üstel yumuşatma) her adımda hızlanıp ardından
yavaşlıyordu. 144 kare/sn'lik sayısal benzetimde (tekerlek adımları, tek geçiş): hız dalgalanması (standart
sapma / ortalama) 0,53–0,56, geçiş başına 1–2 kez hızın ~0,11 durak/sn'ye düşmesi, en yüksek ivme 9–11
durak/sn². İkinci sorun: kaydırma iki durağın arasında bırakılınca kamera orada kalıyordu (benzetimde ilerleme
0,344'te süresiz) — metin gizli, sahne yarı yolda. Üstüne efekt eklemek bu iki sorunu örtmezdi; önce hareket
düzeltildi, efektler onun üstüne kondu.

**Yapılanlar** (model, doku, yeni paket yok; renkler mevcut değişkenlerden):

1. **Kamera arabası** (`three/scroll-store.ts`). İzleyici artık hız üzerinden çalışır: istenen hız hedefe
   uzaklıkla orantılıdır ama bir tavanı vardır (`world.track.cruise`, 0,9 durak/sn); gerçek hız bu değere kritik
   sönümle yaklaşır (ivme = 4 × `damp`), adımlar en çok 1/120 sn'dir. Sonuç yamuk biçimli bir hız eğrisidir:
   yumuşak kalkış, sabit hızla yol, yumuşak oturma. Benzetimde dalgalanma 0,16–0,29'a indi, hız düşmesi kalmadı,
   en yüksek ivme ≈3,3. Uzak hedefte tavan yükselir (1 + 2 × (uzaklık − 1) katı): menüden yapılan atlama
   uzamaz (ölçüm: 1. duraktan 7. durağa ≈2,8 sn).
2. **Geçişi tamamlama** (`world.track.settle`). Kaydırma iki durağın arasındaki "süzülme" bölgesinde bırakılırsa
   0,14 sn sonra sayfa, gidilen yöndeki durağa kendiliğinden kayar (yön yoksa yakın olana); hız ekran
   yüksekliğinin 0,85 katı/sn, en az 0,4 sn. Her tekerlek, dokunma, tuş ve dışarıdan gelen kaydırma bunu keser.
   Yalnızca fare / dokunmatik yüzeyde (`(hover: hover) and (pointer: fine)`), sahne kipinde, panel kapalıyken.
   Dokunmatik ekranda yoktur: tarayıcının kendi atalet kaydırmasıyla çakışır.
3. **Hareket bulanıklığı** (`three/MotionBlurPass.ts`, `three/motion.ts`). three.js'in kendi `Pass` sınıfından
   tek geçiş. Her piksel için derinlikten dünya konumu bulunur, önceki karenin kamerasıyla ekrana yeniden
   yansıtılır; aradaki fark o pikselin ekrandaki hızıdır ve görüntü o doğru boyunca 12 örnekle ortalanır.
   Yakındaki nesne çok, uzaktaki az bulanır; dönüşte her şey birlikte akar (sabit "merkezden dışa" bulanıklık
   değildir). Pozlama 1/48 sn'dir (24 kare/sn'de 180° deklanşör) ve ekranın yenileme hızından bağımsızdır; uzunluk
   ekran yüksekliğinin %3,8'ini geçmez. Yalnızca "high" seviyede (efekt zinciri orada var) ve yalnızca kamera
   hareket ederken (ilerleme hızı > 0,035 durak/sn): durakta geçiş kapalıdır, maliyeti sıfırdır.
   İlk sürüm düz ortalama + sabit örnek kaydırması kullanıyordu: ince parlak çizgiler keskin kenarlı şeritlere
   dönüyor, üzerlerinde taramalı bir doku kalıyordu. Yumuşak deklanşör penceresi (ortası ağır, uçları hafif) ve
   her karede değişen kaydırma ile giderildi; en uzun bulanıklık %5'ten %3,8'e çekildi.
4. **Hız izleri** (`parts/Dust.tsx`). Toz zerreleri nokta yerine ekrana dönük dörtgenlerle çizilir; her zerre,
   önceki karedeki ekran konumundan şimdikine doğru bir kapsüle uzar (başı parlak, kuyruğu sönen). Durakta eskisi
   gibi noktadır. İki seviyede de çalışır: düşük seviyede hız hissini bu verir.
5. **Yatış** (`three/CameraRig.tsx`). Kamera dönüşlerde dönüş yönüne yatar; açı bakış yönünün dönme hızıyla
   orantılıdır, en çok 0,045 radyan (≈2,6°).
6. **Sinema şeritleri ve kenar karartması** (`app/page.tsx`, `globals.css`, `home/StageController.tsx`). Kamera
   duraktan 0,13 durak uzaklaşınca üstten ve alttan ekran yüksekliğinin %6,5'i kadar şerit girmeye başlar, 0,38'de
   tam girer; kenar karartması onunla birlikte gelir. Durağa varınca ikisi de çekilir. Renk `--c-paper`; şeritler
   metnin ve üst çubuğun altındaki katmandadır. Her karede yalnızca `transform` ve `opacity` yazılır.

**Bilerek yapılmayanlar.** Renk ayrışması (kırmızı/camgöbeği saçaklar tek vurgu rengi kuralına aykırıdır); iki
durak arasında kararıp açılma ya da parlama (kameranın yolculuğunu gizler; sitenin anlatımı o yolculuktur);
yeni post-processing paketi (proje kuralı).

**Ayar:** `site.config.ts → world.transit = { blur, streaks, bank, bars, vignette }` — efekt başına güç
(1 = varsayılan, 0 = kapalı). Hareket: `world.track.cruise`, `damp`, `settle: { enabled, idle, pace }`.

**Bu iş sırasında bulunan hata (düzeltildi): seviye bekçisi.** Sahne testler sırasında sessizce "low" seviyeye
düşüyor, parlama, ufuk perdesi ve bulanıklık oturumun sonuna kadar kayboluyordu. Neden: tarayıcı, sekmeyle
etkileşim olmadığında kareleri kısıyordu (ölçüm: sekme görünür ve odaklıyken 30–60 kare/sn, kareler arası 21–42
ms; "low" seviyede de aynı değerler, yani neden sahnenin maliyeti değil). drei'nin `PerformanceMonitor`'ı bunu
yavaş cihaz sayıp seviyeyi kalıcı olarak düşürüyordu. Yerine `Experience.tsx → TierMonitor` yazıldı: 500 ms'lik
6 örneğin ortancasına bakar (eşik: 100 Hz üstü ekranda 60, diğerlerinde 40 kare/sn); düşürdükten sonra yeniden
ölçer ve kare hızı en az %20 artmadıysa "high"a geri dönüp izlemeyi bırakır. Sekme gizliyken, odak yokken ve 250
ms'den uzun aralıklarda ölçmez. Kare başına 20 ms yapay yük ile iki yol da denendi: yük "low"da da sürüyorsa
high → low → high (≈8 sn, sonra kalıcı "high"); yük "low"da kalkıyorsa "low"da kalır. Bedeli: ilk durumda
parlama bir kez ≈4 sn kapanıp açılır. Kısılmanın gerçek ziyaretçide ne sıklıkla oluştuğu **bilinmiyor**; burada
otomasyonla sürülen sekmede görüldü.

**Erişilebilirlik ve seviye** (cihaz bilgisi geçersiz kılınarak çalıştırılıp görüldü). "Hareketi azalt":
efektlerin hiçbiri çalışmaz, geçiş kendiliğinden tamamlanmaz, kamera duraklar arasında atlar. Düşük seviye
(1280×720): bulanıklık yok; izler, yatış, şeritler ve tamamlama var. Dokunmatik (390×844, kaba işaretçi):
tamamlama yok; kullanıcı iki durağın arasında durursa şeritler ve karartma o devam edene kadar ekranda kalır.
WebGL yoksa sahne kipi kapalıdır (`data-stage="off"`), bu katman hiç çizilmez.

**Ölçüm (144 Hz ekran, masaüstü ekran kartı, 2558×1220, DPR 1, "high"):** sekiz geçişin tamamında hareket
sırasında 143,9 kare/sn, %99'luk kare 7,7 ms, en kötü kare 12,1 ms, 20 ms'yi aşan kare yok; durakta 144,1 kare/sn.
Bu değer ekranın yenileme hızına dayanmış durumdadır: zayıf donanımdaki payı **göstermez**. Sekiz geçişin hepsi
bölümün tam başına oturdu (0 px sapma). Gerçek tekerlek olayıyla ileri ve geri tamamlama, Page Down ile bir
sonraki durağa geçiş (≈2,4 sn), ok tuşuyla küçük kaydırmada durakta kalma doğrulandı. Konsolda yalnızca K16'daki
`THREE.Clock` uyarısı var.

**Bedel / açık uçlar:**

- Geçişi tamamlama, kaydırmayı en çok ~1 sn için kullanıcıdan devralır. Bu, hafif de olsa "scroll-jacking"dir;
  rahatsız ederse `settle.enabled: false` (o zaman yarı yolda bırakılan geçiş yarı yolda kalır).
- Bulanıklık, yatış ve şeritler hareket hassasiyeti olan ziyaretçiyi rahatsız edebilir. İşletim sisteminde
  "hareketi azalt" açık olan korunur; açmamış olan korunmaz. `world.transit` ile kısılır ya da kapatılır.
- Bulanıklık yalnızca kameranın hareketini bilir: kendi başına hareket eden parçalar (paketler, dönen semboller)
  bulanmaz. Derinlik yazmayan saydam katmanlar (semboller, izler, toz, ufuk perdesi) arkalarındaki yüzeyin
  derinliğiyle, yani olduklarından uzaktaymış gibi bulanır.
- Bulanıklığın zayıf ama "high" sayılan cihazdaki maliyeti ölçülmedi (uçuş sırasında piksel başına 12 doku okuması).
- Denenmedi: gerçek telefon ve dokunmatik ekran, tümleşik ekran kartlı dizüstü, Safari, Firefox, dokunmatik
  yüzeyin atalet kaydırması ile tamamlamanın birlikte davranışı, yüksek DPR. Kenar karartması `color-mix()`
  içinde `calc()` yüzdesi kullanır; desteklemeyen tarayıcıda yalnızca karartma çizilmez.

## K26 — Ana otomat: gerçek cihazın 3D modeli (site sahibinin isteği, 16.12.2026)

**İstek:** "`#giris` kısmında yeni yaptığım otomat 3D tasarımını kullan."

**Karar:** Kodla çizilen ana otomatın (K18, `HERO_SPEC`) yerine, fotoğraflardan Blender'da modellenen otomat
(`public/models/otomat.opt.glb`, 1,2 MB, 169 bin üçgen) geldi. Giriş, ödeme ve entegrasyon durakları aynı nesneyi
gösterir ve kamera aralarında kesintisiz uçar; yalnızca girişte değiştirmek otomatın uçuş sırasında başka bir cihaza
dönüşmesi demekti. Bu yüzden üç durakta da değişti. Stok durağı ve entegrasyondaki "kil" sıra aynıdır.

**Yapılanlar:**
- `parts/ModelMachine.tsx` modeli yükler ve üzerine MOBVEND terminalini takar: otomatın üstteki iki boş çelik
  plakasının yerine, gerçek boyutta (20 × 28 cm). Ödeme durağındaki telefon, MDB hattı ve ana veri hattı bu yeni konumu
  okur (`world.models.machineSpec`, `world.anchors.terminal`).
- Röntgen: gövde malzemeleri saydamlaşır; modelin gerçek yayları, motorları ve göbekleri görünür kalır.
- Yeni otomat eskisinden kısadır (2,20 → 1,83 m): giriş kamerası aynı oranda yaklaştırıldı, ödeme kamerası
  terminalin yeni yüksekliğine kaydırıldı.
- Model indirilemezse sahne çökmez, kodla çizilen otomat gösterilir (dosya isteği 404'e çevrilerek denendi).

**Bedel / açık uçlar:**
- Otomatın rafları boştur (model öyle): ödeme durağında terminal onay verir ama **artık ürün düşmez**.
- "Üçüncü taraf cihazlar tek ton kil modeldir" kuralının istisnasıdır: ana otomat MAGMA markalı gerçek bir cihazdır ve
  üzerinde MAGMA logosu vardır (bkz. A12, A18).
- İlk yüklemeye 1,2 MB eklendi. Gerçek telefonda kare hızı ve yükleme süresi ölçülmedi.

**Geri almak:** `world.models.machine: ""` (kameralar ve `anchors.terminal` K18 değerlerine döndürülmeli).

## K27 — Son duraktaki "M": Blender modeli (site sahibinin isteği, 16.12.2026)

**İstek:** "Otomatlarınızı birlikte dijitalleştirelim" bölümündeki 3D M harfi Blender'da güzel bir modelle değiştirilsin.

**Karar:** Kodla çizilen dört kapsülün (`MMark3D`) yerine `public/models/mobvend-m.opt.glb` (155 KB, 23 bin üçgen) geldi.
**Logo değişmedi:** modelin önden silueti, orantıları ve renk geçişleri `src/lib/brand-mark.ts` verisinden üretilir.

- Dört bacak iki katmandadır (ön: 1. ve 3., arka: 2. ve 4.); kesit yuvarlak değil yumuşak köşeli, yüzey cilalıdır.
- Katmanların birbirine düşürdüğü gölge dokuya pişirildi (sahnede gölge haritası yok). Yan yüzde ince bir ışık kanalı var.
- `parts/ModelMark.tsx` modeli yükler; dosya gelmezse kodla çizilen M gösterilir (404 ile denendi). Zayıf cihazda cila
  katmanı kapanır.
- M hafif yan durur ve ağır ağır iki yana döner (`ContactStop.tsx` → `TURN`): tam önden bakışta kalınlık görünmezdi.
- Veri hatları artık M'nin arkasında biter; ana hat eskiden M'nin ön yüzünü delip geçiyordu (`DataRail.tsx`).
- Telefonda M'nin ayağı bölüm etiketinin üstüne biniyordu: `cameras.contact.mobileTarget` y 3,0 → 2,2.

**Geri almak:** `world.models.mark: ""`.

## K28 — Uygulama alanları: altı cihazın Blender modeli (site sahibinin isteği, 16.12.2026)

**İstek:** "Doğru altyapı her şeyi değiştirir!" bölümündeki "sunucular" için profesyonel 3D tasarım.

**Yorum:** O nesneler sunucu değil, bölümün listesindeki altı cihazın maketleriydi (K11, K21); o kadar sadeydiler ki sunucu
kabini gibi okunuyorlardı. Sunucu koymak metinle çelişeceği için cihazların kendisi ayrıntılı modellendi.

- `public/models/uygulama-alanlari.opt.glb` (1,15 MB, 114 bin üçgen): otomat, araç yıkama (araç ve üç fırça), şarj
  istasyonu, kahve makinesi, su dolum, bahşiş noktası ve döner tabla. Marka, yazı, gerçek ürün taklidi yok.
- Tablanın ortasındaki düğümden her cihaza ışıklı bir hat gider; ana veri hattı bu düğüme bağlanır.
- Renkler dosyada değildir: doku yalnızca pişirilmiş gölgedir, tonlar `theme.scene`'den gelir (`parts/ModelApplications.tsx`
  → `FINISH`). "Kil" kuralı korunur: cihazlar lacivert-gri tonlarda, tek doygun renk vurgu mavisi.
- Terminaller modelde değil, sitenin kendi `PaymentTerminal`'ıdır; dosyadaki `Terminal_1…6` yuvalarına takılır.
- Araç yıkamanın fırçaları döner ("hareketi azalt" modunda durur). Dosya gelmezse eski sade maketler gösterilir.
- Telefonda öndeki cihaz bölüm etiketine değiyordu: `cameras.applications.mobileTarget` y 0,6 → −0,2. 1280×720'de tabla, cihaz listesinin ilk
  satırına giriyordu: `target` y 0 → −0,45.

**Bedel:** İlk yüklemeye 1,15 MB eklendi; üç modelin toplamı 2,5 MB. Gerçek telefonda ölçülmedi.

**Geri almak:** `world.models.applications: ""`.

## K29 — Stok durağı: gerçek otomat, dolu raflar (site sahibinin isteği, 16.12.2026)

**İstek:** "Boşalan ürünleri zamanında yenileyin" bölümündeki otomat, gerçek otomatın tasarımı olsun ve içi ürünle dolsun.

**Karar:** Kodla çizilen otomat (`SpiralMachine`) yerine girişteki model (`otomat.opt.glb`, K26) rafları dolu olarak gösterilir
(`parts/StockMachine.tsx`). `SpiralMachine` silinmedi: entegrasyon durağında ve yedek olarak kullanılıyor.

- `public/models/urunler.opt.glb` (498 KB): 30 ürün (kutu, şişe, cips, kuruyemiş, bar, bisküvi, karton kutu, bardak) ve dönen yaylar.
  Ambalajlar bu proje için çizildi: marka ve yazı yok, renkler `theme.scene.products` setinden ve karışımlarından.
- Raf ölçüleri, yay yerleri ve hangi şeritte ne durduğu `world.models.machineSpec.shelves`'tedir (6 raf, 65 şerit).
- Otomat modelinde yaylar ayrı düğüme (`Yaylar`) alındı; stok durağında yerlerine dönen yaylar gelir. Başka bir şey değişmedi.
- Hikâye korundu: bir şerit satar (yay döner, ürün düşer, terminal onay verir), bir şerit boşalır, kırmızı yanar ve dolar.
  Eski sürümde kritik şeritte bir ürün kalıyordu; gerçek rafta bu dolu göründüğü için şerit artık tamamen boşalıyor.
- Eski otomatın kolonundaki doluluk ekranı gerçek cihazda olmadığı için yok. Rafın altındaki amber / kırmızı ışık da gerçek
  cihazda yoktur; yalnızca azalan ve boşalan şeridi işaretler.
- Otomat sahnede 1,85 kat büyütülür (`StockStop.tsx` → `SCALE`); masaüstü kamerası değişmedi. Telefonda kamera yaklaştırıldı
  (`cameras.stock.mobilePosition` / `mobileTarget`): otomat eskisinden dar olduğu için küçük kalıyordu.

**Geri almak:** `world.models.products: ""`.

## K30 — Telemetri durağı: filo, Blender modeli oldu (site sahibinin isteği, 16.12.2026)

**İstek:** "Sahadaki gücünüz kontrol altında" bölümündeki yuvarlak nesneler için profesyonel ve modern 3D tasarım.

**Karar:** Düz beyaz küreler ve köşeli top yerine `public/models/filo.opt.glb` (569 KB) geldi (`parts/ModelFleet.tsx`).

- Merkez: panelli platform çekirdeği, iki jiroskop halkasının içinde kendi milinde döner.
- Yedi lokasyon: her biri durum bantlı, halkalı bir küre. Cihazlar lokasyonun çevresindeki üç yörüngede dizilidir.
- Bir cihaz kırmızıya döner, lokasyonu da kırmızı yanar, ~3 sn sonra yeşile dönüp normale iner: metindeki "arızayı anında tespit,
  uzaktan müdahale". Eskiden kırmızı noktalar hiç düzelmeden yanıp sönüyordu.
- Renkler dosyada değil `parts/finish.ts` → `FINISH`'tedir; dosyada yalnızca pişirilmiş gölge (köşe rengi) vardır, doku yoktur.
- Lokasyonlar ve cihazlar örnekli ağdır; cihaz sayısı `quality.ts` → `BUDGET.fleet`'ten gelir (460 / düşük seviyede 180). Bu sayı
  görseldir, gerçek cihaz sayısını göstermez.
- Kamera yükseltildi, sis yaklaştırıldı (`cameras.telemetry`, `looks.telemetry.fog`): yörüngeler açıldı, filo rakamların altına
  girmiyor, uzaktaki veri hattı arkadan görünmüyor. Stok otomatı bu duraktan görünmesin diye kamera yola çıkınca büyür.
- Eski çizim `parts/SimpleFleet.tsx`'te yedek olarak duruyor; ışın demetleri ile kürelerin kayması düzeltildi.
- Yüksek kalite seviyesinde K29'un beyaz ambalajları aşırı parlıyordu; ürün malzemeleri koyulaştırıldı (`tuneMaterial`).

**Geri almak:** `world.models.fleet: ""`. Kamera ve sis de eski değerine alınmalı: position `[3.4, 11.2, -5]`, target `[-2.4, 9.1, -14.4]`,
mobilePosition `[0, 10.4, -2.5]`, mobileTarget `[0, 9, -16]`, fog `[16, 52]`.

## K31 — Raporlama: tek sıra yerine üç grafik, Blender modeli (site sahibinin isteği, 16.12.2026)

**İstek:** "Şeffaf ve Detaylı Finansal Raporlama" bölümünde çok daha göz alıcı, animasyonlu bir 3D grafik; tek çubuk dizisi yerine
birden fazla çubuk grafiği.

**Karar:** K23'ün kodla çizilen grafiğinin yerine `public/models/rapor.opt.glb` (428 KB) geldi (`parts/ModelCharts.tsx`).
Üç grafik, metindeki üç filtrenin karşılığıdır:

- **Tarih:** 12 sütun × 3 sıra = 36 ışıklı çubuk; önde alçak, arkada yüksek. Arkalarında arka sırayı izleyen eğilim çizgisi.
- **Cihaz:** üst üste binen disklerden sekiz sütun (sütun başına en çok 12 disk).
- **Ödeme yöntemi:** iç içe üç halkalı gösterge.

**Canlandırma.** Işıklı bir kemer ~3,6 sn bekler, ~2,4 sn'de çubukların üstünden geçer. Geçtiği sütun yeni değerine yaylanır; diskler
ve halkalar ardından güncellenir ("saniyeler içinde listeleyin"). Üç görünüm sırayla döner (`LEVELS`, `COUNTS`, `FILLS`).
"Hareketi azalt" modunda ilk görünüm sabit durur.

**Veri.** K11 geçerlidir: her şey temsilîdir, sahnede rakam yoktur. Arka sıranın ilk görünümü K23'teki saatlik dağılımın ikişer saatlik
ortalamasıdır; öteki sıralar, görünümler, disk sayıları ve halka oranları yalnızca görseldir. HTML'deki "temsilîdir" notu duruyor.

- Çubuklar ve diskler örnekli ağdır. Çubuk ölçeklenmez, üst yarısı taşınır: köşeler ve metal çerçeve her boyda aynı kalır.
- Camdaki yansıma K23 yöntemidir (ikinci çizim yok), üç sıraya genişletildi; yalnızca çubuklar yansır.
- Kırmızı "hatalı" dilimi kalktı: yeni halkalar ödeme yöntemini gösterir, uyarı rengi gerektiren bir durum yoktur.
- Grafik, stok durağının kadrajına taşmasın diye kamera yola çıkınca büyür. Kamera ve metin değişmedi.
- Yüzey tablosu (`FINISH`) filoyla ortak olduğu için `parts/finish.ts`'e taşındı.
- K23'ün grafiği `parts/SimpleChart.tsx`'te yedektir: dosya yoksa ya da yüklenemezse o gösterilir.

**Geri almak:** `world.models.charts: ""`.

## K32 — Yeni durak: Personel Kart (site sahibinin isteği, 17.12.2026)

**İstek:** Spor salonu, fabrika, özel şirket gibi yerlerde kişilere verilen, içine bakiye yüklenen kartların ("Cüzdan") sitede
ayrıntılı ve 3D olarak gösterilmesi.

**Karar:** Ödeme'den sonra yeni bir durak (`wallet`, 10 duraklı yolculuğun 3.'sü) ve bir panel (`/#personel-kart`). Yeni sayfa açılmadı (K22).

**Sahne** (`stops/WalletStop.tsx`, `parts/ModelWallet.tsx`, model `public/models/personel-kart.opt.glb`, ~1,5 MB): üç dev kart, üstlerinde üç
mekân: spor salonu, fabrika, şirket. Biri önde ve parlak, ikisi arkada küçük ve kısıktır. Döngü ~10,6 sn sürer:

1. **Tanımla:** kartın üç katmanı (ön yüz, anten ve yonga, arka yüz) birleşir.
2. **Yükle:** 16 dilimli bakiye halkası, panelden inen hatla birlikte dolar.
3. **Okut:** kart mekândaki terminale gider, ekran yeşile döner, ürün çıkar, halka 3 dilim eksilir.
4. **Takip et:** hareket ışığı panele geri döner.

Sonra sıradaki mekân öne gelir. Ziyaretçi bir mekân düğmesine basarsa kendiliğinden ilerleme durur. Metin katmanı ile sahne
`wallet-store.ts` üzerinden konuşur; sağ alttaki adım listesi sahneyle eş zamanlı yanar.

- **İçerik kaynağı:** metinlerdeki her özellik MOBVEND panelinin Cüzdan modülünde doğrulandı. "Kart yalnızca belirli lokasyonda çalışır"
  gibi bir özellik yazılmadı: koddaki davranış bunu desteklemiyor. Halkadaki dilimler temsilîdir, sahnede rakam yoktur (K11).
- **Kart tasarımı temsilîdir:** MOBVEND "M"si tek renk, kişi bilgisi yerine çizgi ve siluet. Panelde de böyle yazar.
- Terminaller okutma anı seçilsin diye yuvalarına göre 1,7 kat büyüktür.
- Dikey ekranda yalnızca öndeki mekân çizilir, kart onun üstünde durur. "Hareketi azalt" modunda kart tanımlı ve halka dolu hâlde
  sabittir; mekân düğmeleri çalışır.
- Üst menüye "Personel Kart" eklendi. Yer açmak için ana sayfadaki sayaçta bölüm adı 1408 px altında gizlenir; Blog başlığında bağlantı
  yalnızca 1280 px ve üstünde görünür (Blog tasarımı değişmedi).
- Sembol bütçesi 54 → 60 / 27 → 30 oldu: bütçe duraklara bölündüğü için durak başına sayı aynı kaldı.

**Geri almak:** yalnızca model için `world.models.wallet: ""` (kodla çizilen sade kart). Durağın tamamı için `STOP_ORDER`'dan `wallet`'ı,
`Chapters.tsx`'ten `<Wallet />`'ı çıkarın.

## K33 — Son duraktaki "M": otomat spirali (site sahibinin isteği, 17.12.2026)

> **K34 ile değişti (18.12.2026).** Aşağıdaki tasarım artık sitede değildir.

**İstek:** "Otomatlarınızı birlikte dijitalleştirelim" bölümündeki 3D M, otomat spirali gibi görünsün; bakan kişi bunu anlasın.

**Karar:** Dört kapsüllü M'nin (K27) yerine `public/models/mobvend-m-spiral.opt.glb` (257 KB, 41 bin üçgen) geldi: otomat rafında
duran, kesintisiz tek tel. Telin her sarımı logonun dış hattını çizer (`src/lib/brand-mark.ts` ile aynı koordinatlar), 7 sarım derinliğe
doğru dizilir. Önden logonun silueti, açıdan bakınca otomat yayı görünür.

- **Elenenler** (Blender'da denendi): her bacağı ayrı yay olan M ve bacakları dolaşan tek yay. İkisi de "yay yığını" gibi okunuyor,
  yandan bakınca harf dağılıyordu.
- **Otomat olduğunu anlatan parçalar:** raf ve şerit ayraçları, ışıklı fiyat rayı (etiketler boş, yazı yok), arkada motorlar, M'nin üç
  ayağında ürünler. Ürünler stok durağının dosyasındandır (`urunler.opt.glb`, K29): ek indirme yok.
- **Hareket:** 4,4 sn'de bir yay bir tur ilerler, motor göbekleri döner, öndeki ürün düşer (`parts/ModelSpiralMark.tsx` → `T`). Tel gerçekten
  M'nin çevresinde kayar: uçları gölgelendiricide `uv.x` (sarım numarası) ile kırpılır. "Hareketi azalt" modunda durur.
- **Okunurluk:** arka sarımlar koyulaşır. M yana dönük durur ve az salınır (`ContactStop.tsx` → `TURN`): tam önden spiral, çok yandan harf
  kaybolur.
- Logo renkleri soldan sağa aynı sırayladır; logo dosyaları değişmedi. Katmanlı dört kapsül görünümü bu modelde yoktur, yalnızca dış hat vardır.
- Kamera biraz yukarıdan bakar (`cameras.contact`); veri hatları rafın motor panelinin ardında biter.

**Geri almak:** `world.models.spiral: ""` (K27'deki M gösterilir; o dosya yedek olarak duruyor, normalde indirilmez).

## K34 — Son duraktaki "M": yandan görünen otomat yayı (site sahibinin fikri, 18.12.2026)

> **K35 ile değişti (aynı gün).** Motor, raf ve ürünler kaldırıldı; aşağıdaki tasarım artık sitede değildir.

**İstek:** Bir otomat spirali yandan bakınca M harfine benzer; son duraktaki 3D M bu fikirle tasarlansın.

**Karar:** K33'ün yerine `public/models/mobvend-m-yay.opt.glb` (172 KB, 29 bin üçgen) geldi. K33'te yayın ekseni izleyiciye bakıyordu ve M,
telin dış hat kesitiydi. Burada yay **yandan** görülür: bir helisin iki sarımı dört çizgi verir (çık, in, çık, in), yani M'nin kendisidir.

- **Logoyla ilişkisi:** M, logonun kutusunu (140,3 × 72,7) tam doldurur. Logoda da çıkan çizgiler önde, inenler arkadadır. Renkler logonun
  bacak renkleridir, tel boyunca kesintisiz geçer. Tel, logonun çizgisinden incedir: logo kalınlığında yay değil hortum gibi duruyordu.
- **Biçim:** eksenden bakınca tam dairedir. Yalnızca eksen boyunca ilerleyişi ayarlandı (`build_my.py` → `K`): düz bacak, yuvarlak köşe.
- **Otomat olduğunu anlatan parçalar:** M'nin devamı sık sarımlı çelik yaydır ve soldaki motora girer; raf, kılavuz çıtalar, uçta boş fiyat
  etiketi, iki kemerin altında ürünler (`urunler.opt.glb`, ek indirme yok).
- **Hareket:** 5,2 sn'de bir yay kendi ekseninde bir tam tur atar; M dağılıp yeniden kurulur, öndeki ürün sağdan düşer (solda başlık vardır).
  Tur başında motordan uca bir ışık akar. "Hareketi azalt" modunda durur.
- **Veri hatları** motorun içinde biter. Yeri ekran yönüne göre değişir: `parts/stage-layout.ts` → `MARK`, `markMotor`.
- **Duruş:** hafif sağdan bakılır (`MARK.turn`). Açı büyürse M halkalara, soldan bakılırsa "U"ya dönüşür.

**Geri almak:** `world.models.spiral: ""` K27'deki M'yi gösterir (veri hatları yine motorun yerinde, M'nin solunda biter). K33'e dönmek için
`objects-3d/mobvend-m-spiral/web-k33/` içindeki üç bileşen ve model geri konur; `Glyphs.tsx` yine `RAIL_POINTS` kullanmalıdır.

## K35 — Son duraktaki "M": önden M, yandan spiral (site sahibinin isteği, 18.12.2026)

> **K36 ile değişti (aynı gün).** Yandan bakınca sarımlar düzensizdi; tel artık iki ayrı biçim alır ve altında tepsi vardır.

**İstek:** Spiral motoru ve içindeki ürünler olmasın; önden bakınca M, yandan bakınca spiral görünsün.

**Karar:** `public/models/mobvend-m-yay.opt.glb` yenilendi (106 KB, 20 bin üçgen): yalnızca tek parça tel.

- **Biçim:** tel M'nin dört çizgisini soldan sağa çizer, aynı izden geri döner, yeniden çizer; bu sırada halka atarak derine ilerler.
  Önden üç kat üst üste biner (tek M), yandan altı sarım yan yana dizilir. Ölçüler: `build_my.py` → `TURNS`, `DEP`, `RY`.
- **Perspektif payı:** arka katlar kameradan uzak olduğu için küçülür ve M'nin bacakları çift görünürdü. Arka katlar,
  kameranın o anki uzaklığına göre gölgelendiricide genişletilir (`uCam`): telefonda da geniş ekranda da tek M görünür.
- **Raf da kaldırıldı** (istekte yoktu): motor ve ürün olmadan anlamı kalmıyordu, dönerken de M'yi kapatıyordu.
- **Hareket:** 10,2 sn'lik döngü: 4,2 sn önden (M), yana döner, 2,2 sn yandan (spiral), öne döner; her seferinde öbür yana
  (`parts/ModelSpiralMark.tsx` → `T`). Durağa varınca baştan başlar: ilk görülen hep M'dir. "Hareketi azalt" modunda M olarak durur.
- **Veri hatları** artık M'de bitmez (motor yok, ince tel ucu gizlemez): arkasından geçip ekranın dışında biter.

**Geri almak:** motorlu sürüm (K34) `objects-3d/mobvend-m-yay/eski-motorlu/web/` içinde; o sürümde `Glyphs.tsx` `railPoints(portrait)` kullanır.

## K36 — Son duraktaki "M": tepsi üstünde, M'den düzgün spirale açılan tel (site sahibinin isteği, 18.12.2026)

> **K37 ile değişti (aynı gün).** Yandan görünen şey otomat spiraline benzemiyordu; tel ve kamera açısı gerçek spirale göre yeniden kuruldu.

**İstek:** Yandan bakınca 3D spiral bozuluyor; M ve spiral görünümünde altında tepsi olsun.

**Neden bozuluyordu:** K35'te tek sert şekil hem M'yi çiziyor hem derine ilerliyordu. Yandan bakınca sarımlar farklı uzaklıklara düşüyor,
farklı boyda görünüp birbirine giriyordu. Bu, ölçü ayarıyla giderilemez.

**Karar:** `public/models/mobvend-m-yay.opt.glb` yenilendi (226 KB, 32 bin üçgen). Telin **iki biçimi** vardır (şekil anahtarı `Spiral`):

- **M (önden):** iki sarımlık yay; tel bu yolu üç kez üst üste geçer. Katlar aynı yerde olduğu için hiçbir ekranda çift bacak görünmez;
  K35'teki perspektif payına gerek kalmadı.
- **Spiral (yandan):** aynı tel dönüş sırasında açılır, derinlik ekseninde altı eşit sarımlık düzgün bir silindirik yay olur.
- **Açı:** yandan bakış 64°'dir (`ModelSpiralMark.tsx` → `SIDE`). 90°'de halkalar zikzağa dönüşür. Hep aynı yöne döner: öbür yönden
  bakınca halkalar kapanıyor.
- **Tepsi:** iki görünümün de altındadır ve birlikte döner; dört kenarında ışık çizgisi, yayın iki yanında alçak çıta vardır. Motor ve ürün
  yoktur (K35). Gölgesi iki biçim için ayrı pişirildi (köşe rengi: kırmızı = M, yeşil = spiral), geçişte karışır.
- **Hareket:** 11,4 sn'lik döngü: 4,2 sn M, 2,1 sn açılma, 3 sn spiral, 2,1 sn kapanma. "Hareketi azalt" modunda M olarak durur.

**Geri almak:** tepsisiz sürüm (K35) `objects-3d/mobvend-m-yay/eski-tepsisiz/web/` içinde.

## K37 — Son duraktaki "M": gerçek otomat spirali (site sahibinin isteği, 18.12.2026)

> **K38 ile değişti (aynı gün).** Tek spiral siyah ve gri iki spiral gibi okunuyordu; yerine rafta dört spiral geldi.

**İstek:** M doğru; yandan görünüş bozuk. Spiral, `objects-3d/drive-1Detmk_Nb_sFIy6QCAUCuBasZPopxbXTX-1600.webp` fotoğrafındaki gibi olsun,
tasarım mantıklı ve kurgulu olsun.

**K36'da yanlış olan:** tel gerçeğine göre çok kalındı (kalınlık/çap 0,125; fotoğrafta yaklaşık 0,05) ve maviydi, göz hizasından
bakılıyordu, kanalı yoktu. Ayrıca tel, dönerken ekseni değiştirdiği için ara kareler ne M ne yaydı.

**Karar:**

- **Kurgu:** M zaten iki sarımlık bir yayın yandan görünüşüdür. Yay **aynı eksende** kalır; yana dönerken sarımları sıkışır (2 → 8), tel
  incelir (0,062 → 0,0165) ve logonun renginden çeliğe döner. Her ara kare düzgün bir yaydır: biçim iki hazır şekil arasında geçişle değil,
  formülle köşe gölgelendiricisinde hesaplanır (`parts/spiral-wire.ts`). Kalınlık/çap 0,055, adım/çap 0,39; arka uçta sarım kapanır.
- **Kanal:** tepsi telin uzunluğu boyuncadır; iki yanındaki bölmeler M'de yoktur (ayaklar kapanmasın), dönerken tepsinin yüzünden yükselir. Motor, mavi
  yay başlığı ve ürün yoktur (K35'teki istek).
- **Bakış:** 57° yana ve 15° öne eğik: kanala önden ve yukarıdan bakılır (`ModelSpiralMark.tsx` → `SIDE`).
- **Hareket:** 13 sn'lik döngü: 4,2 sn M, 2,4 sn dönüş, 4 sn spiral, 2,4 sn geri. Spiral kendi ekseninde döner, sarımlar gerçek otomattaki gibi
  öne ilerler (döngüde 3 tam tur). "Hareketi azalt" modunda M olarak durur.
- **Yerleşim:** kanal yana dönünce ekranda yükselir; başlığa ve üst menüye binmemesi için geniş ekranda sağa kayar ve küçülür
  (`stage-layout.ts` → `MARK.wide.aside`).
- **Parlama:** ince çelik tel parlama açıkken beyaz bir lekeye dönüşüyordu; parlaklığı tavanlıdır (`uShine`).
- **Dosya:** GLB'de yalnızca tepsi ve bölmeler vardır (85 KB; K36 226 KB'tı). Gölge iki görünüm için ayrı pişirilir; spiralinki dört dönüş
  konumunun ortalamasıdır. Tel ölçüleri `build_my.py` ile `spiral-wire.ts` içinde aynı olmalıdır.

**Geri almak:** K36 `objects-3d/mobvend-m-yay/eski-k36/web/` içinde.

## K38 — Son duraktaki "M": rafta dört spiral birleşip M olur (site sahibinin isteği, 18.12.2026)

> **K39 ile değişti (19.12.2026).** Aşağıdaki tasarım artık sitede değildir.

**İstek:** Önce yan yana dört otomat spirali, bir insan yandan bakıyormuş gibi görünsün; sonra dördü (aynı renk) birleşip mavi olsun ve M
oluşsun. K37'de siyah ve gri iki spiral iç içe geçmiş gibi görünüyordu.

**K37'de yanlış olan:** tel aynasıydı ve uzaktaki yarısı ayrıca koyulaştırılıyordu: telin bir yarısı siyah, öbür yarısı gri görünüyordu. Sarımlar
da ekranda üst üste biniyordu.

**Karar:**

- **Kurgu:** M dört çizgidir, rafta dört spiral vardır: her spiral bir çizgi olur. Ekseni M'deki çizgisine taşınır, sarım yarıçapı sıfıra iner,
  tel kalınlaşır, çelikten logonun mavisine döner (`parts/spiral-wire.ts`; her ara kare gerilen bir yaydır). Sonuçtaki M, K36–K37'deki M ile aynıdır.
- **Okunurluk:** sarım çapı (0,27), adım (0,17), sıra aralığı (0,53) ve bakış (64° yana, 26° öne) birlikte seçildi: ekranda komşu halkalar ve
  komşu sıralar üst üste binmez. Çelik satendir, uzaklıkla koyulaşmaz: dört spiral aynı renktir.
- **Raf:** beş alçak bölmeli tek tepsi, iki görünümün de altındadır. Bölmeler spiraller kalkarken tepsiye iner. Motor ve ürün yoktur.
- **Hareket:** 15,3 sn'lik döngü: 4,6 sn raf (spiraller kendi ekseninde döner), 2,8 sn birleşme, 5,5 sn M, 2,4 sn açılma. Durağa varınca raftan
  başlar (`ModelSpiralMark.tsx` → `T`, `VIEW`). "Hareketi azalt" modunda M olarak durur.
- **Dosya:** GLB'de yalnızca tepsi ve bölmeler vardır. Tel ölçüleri `build_my.py` ile `spiral-wire.ts` içinde aynı olmalıdır.

- **Dosya adı değişti:** `mobvend-m-yay.opt.glb` → `mobvend-m-raf.opt.glb`. K36–K38 aynı adı kullanıyordu; tarayıcıda kalan K36 dosyasındaki
  M biçimli tel, yeni kodda tepsi malzemesiyle siyah çiziliyor ve spirallerin üstüne biniyordu. İçerik değişince ad da değişmelidir.

**Geri almak:** K37 `objects-3d/mobvend-m-yay/eski-k37/web/` içinde.

## K39 — Son duraktaki "M": MOBVEND-Spiral-V5 (site sahibinin dosyası, 19.12.2026)

**İstek:** 3 boyutlu M yerine `MOBVEND-Spiral-V5.blend` kullanılsın.

**Karar:** K38'in dört spirali ve tepsisi kalktı; yerine dosyadaki tek parça boru geldi (`public/models/mobvend-m-v5.opt.glb`, 450 KB,
11,5 bin üçgen). İki sarımlık ince spiral, kalınlaşıp dönerek logonun M'si olur.

- **Dosyadan aynen gelenler:** biçim (10 şekil anahtarı), logo renkleri, dönüş ve geçişin hızı (kare 1–64, 24 kare/sn). Boru web için
  seyreltildi (64,6 → 11,5 bin üçgen); kalan köşeler her karede kaynaktakiyle aynı yerdedir (`objects-3d/mobvend-m-v5/export_v5.py` denetler).
- **Alınmayan:** son karelerdeki düz logo ve "MOBVEND" yazısı. Bunlar 3B nesne değil, kompozitörde bindirilen PNG'lerdir; metin sahneye gömülmez.
- **Siteye göre eklenenler:** ışık, cila ve parlama sahnenindir (kaynak Workbench ile çizilir). Hareket döngüye alındı, çünkü dosyada
  yalnızca gidiş var: 0,9 sn spiral, 2,6 sn açılma, 6 sn M, 2,4 sn geri (`ModelSpiralMark.tsx` → `T`). Durağa varınca spiralden başlar.
  "Hareketi azalt" modunda M olarak durur.
- **Duruş:** M kameraya doğru yatar (`MARK.lean`); spiral M'den yüksek olduğu için üst menüye değmesin diye biraz aşağıda durur (`MARK.drop`).

**Geri almak:** K38 `objects-3d/mobvend-m-yay/eski-k38/web/` içinde.

## K40 — Son duraktaki "M"nin altında MOBVEND yazısı (site sahibinin isteği, 19.12.2026)

**İstek:** Model M harfine dönüşünce altında MOBVEND yazsın.

**Karar:** `MOBVEND-Spiral-V5.blend` dosyasının ikinci sahnesindeki beyaz logo yazısı kullanılır (`public/images/mobvend-yazi.webp`; harfler
logonun kendi harfleridir, site fontuyla yazılmadı). Yazı 3B nesne değildir: HTML katmanında durur, her karede M'nin ekrandaki yerine taşınır
(`parts/mark-word.ts`). Böylece parlama ve ton eşleme harfleri etkilemez.

- **Zaman:** M oluşunca 0,7 sn'de alttan gelir, M yeniden açılmadan önce 0,4 sn'de kaybolur. "Hareketi azalt" modunda hep görünür.
- **Ölçü:** M ile aynı genişlikte (`MARK.word`). Kaynakta M küçülür ve yazı onun iki katı genişliktedir; sitede o ölçü başlığa binerdi.
- **Kısa ekran:** yazı bölüm adına ya da başlığa değecekse M ile birlikte gerektiği kadar yukarı kayar. Üst menüye kadar yer yoksa
  (yatay tutulan telefon) yazı gösterilmez, M yerinde kalır.
- WebGL yoksa M de yazı da yoktur.

## K41 — Ödeme durağı: PAVO cihazı ve kredi kartı (site sahibinin isteği, 19.12.2026)

**İstek:** Ödeme aşamasında telefon okutma animasyonu yerine otomatın üzerinde PAVO cihazının 3B modeli dursun; 3B bir kredi kartı cihaza okutulsun.

**Karar:**

- **Cihaz:** ana otomatın terminali artık PAVO'dur (`public/models/pavo.opt.glb`, `parts/PavoTerminal.tsx`). Model, site sahibinin verdiği üç gerçek
  fotoğraftan Blender'da üretildi (`objects-3d/pavo`). Aynı otomat giriş, ödeme, entegrasyon ve stok duraklarında göründüğü için PAVO dördünde de vardır.
- **Ölçü:** cihaz gerçek boyundadır (≈ 9,6 × 14,6 cm); önceki terminal 20 × 28 cm çizilmişti. Cihaz büyütülmedi, ödeme kamerası yaklaştırıldı
  (~75 cm, dikeyde ~60 cm). Yakın çekimde fare paralaksı ve salınım uzaklıkla orantılı azalır (`CameraRig.tsx` → `PARALLAX_REACH`).
- **Kart:** gerçek ölçüsünde (85,6 × 54 mm) temassız kredi kartı (`public/models/kredi-karti.opt.glb`, `parts/CreditCard.tsx`, kaynağı
  `objects-3d/kredi-karti`). Banka, kart kuruluşu, isim ve numara yoktur; numaranın yerinde kabartma noktalar durur.
- **Hareket:** kart cihazın sağında bekler, ekranın alt yarısına yaklaşır, NFC halkaları yayılır, PAVO'nun ekranı yeşile döner ve tik gösterir, kart
  çekilir. Süreler tek yerdedir: `parts/payment-cycle.ts` (4,6 sn; önceki 3,2 sn). "Hareketi azalt" modunda kart ekranda sabit durur.
- **Değişmeyen:** kahve makinesi, uyumlu otomatlar, uygulama alanları ve Personel Kart sahneleri kodla çizilen terminali (`PaymentTerminal`) kullanmaya
  devam eder; o bileşen PAVO dosyası yüklenemezse yedektir.

**Doğrulanmalı:** kartın okutulduğu yer. PAVO'nun temassız antenini gösteren belge bulunamadı; kart ekrana okutuluyor.

**Geri almak:** `world.models.terminal` boş bırakılırsa eski terminal gelir.

## Site sahibinin doğrulaması gereken açık maddeler

| # | Madde | Nerede | Risk |
|---|---|---|---|
| A1 | "53x53 mm'lik minimal tasarım": fotoğraftaki terminal tablet boyutunda görünüyor | Çözümler | Ürün tanımı hatalı olabilir |
| A2 | "ATEX" sertifikası (patlayıcı ortam sertifikası; ödeme terminali için olağandışı) | Çözümler | Yanlış sertifika iddiası |
| A3 | "PCI 6.x" ile "PCI PTS 6.x" tutarsız | Çözümler / SSS | Teknik tutarlılık |
| A4 | "Nakit ve dijital cüzdan entegrasyonları da mevcuttur", "İstanbulkart" | SSS | Ürün kapsamı |
| A5 | "Cihaz arızalarında hızlı müdahale garantisi" ("garanti" hukuken bağlayıcı) | Ana sayfa özellikler | Hukuki |
| A6 | 3000+ cihaz iddiası ile panelde "Total 396" | Telemetri durağı | Yanıltıcı rakam |
| A7 | Referans yorumlarının gerçekliği | Gizli | Yanıltıcı reklam |
| A8 | Terminal fotoğrafının çerçevesindeki marka işareti MOBVEND'e ait görünmüyor | Çözümler | Marka/OEM |
| A9 | Stok fotoğrafların (about-*, home-slide-*) ve terminal fotoğrafının lisansı | Alt sayfalar | Telif |
| A10 | Logo yazısı SVG içinde gömülü PNG; gerçek vektör yazı yok | Header/Footer | Baskı/ölçek kalitesi |
| A11 | Kart tipi görsellerinde (manyetik/çipli/temassız/qr) ve `about-1` fotoğrafında terminal ekranında **eski pembe logo** görünüyor | Çözümler, Hakkımızda | Marka tutarlılığı; yeni fotoğraf gerekir |
| A12 | Ödeme kuruluşu logolarının (Mastercard, Visa, TROY, Multinet, Google Pay, Apple Pay) ve otomat markası logolarının kullanım izni / anlaşma durumu | Ana sayfa | Marka kullanımı |
| A14 | Altı sayfanın tek adreste toplanmasının arama sıralamasına etkisi (K22): yayından sonra Search Console'da izlenmeli; eski adreslerin dizinden düşmesi beklenir | Tüm site | SEO |
| A15 | Ana sayfanın koyu paleti (`theme.cine`) ve 3D'de parlama sorulmadan seçildi (K22); onay ya da değişiklik bekliyor | Ana sayfa | Marka |
| A16 | Blog ve 404 hâlâ aydınlık "Stüdyo" görünümünde: ana sayfadan bloga geçişte görünüm değişir. Ana sayfa onaylanırsa blog da aynı dile taşınacak (site sahibinin planı) | Blog, 404 | Tutarlılık |
| A13 | İletişim formu mesajları artık Web3Forms (üçüncü taraf, yurt dışı) üzerinden iletiliyor; gizlilik politikası / KVKK aydınlatma metninde belirtilmesi gerekir. Metin yazılmadı **[DOLDURULACAK]** | İletişim, Gizlilik Politikası | KVKK |
| A17 | Geçişi kendiliğinden tamamlama ve geçiş efektleri (K25) sorulmadan seçilen varsayılanlarla açık: sayfa, iki durağın arasında bırakılınca ~1 sn kendi kendine kayar; bulanıklık ve yatış hareket hassasiyeti olan ziyaretçiyi rahatsız edebilir. Onay ya da kısma bekliyor (`world.track.settle`, `world.transit`) | Ana sayfa | Kullanılabilirlik |
| A18 | Ana otomat ve stok durağındaki otomat MAGMA markalı gerçek cihazın modeli (K26, K29): tasarımın ve logonun ana sayfada kullanım izni | Ana sayfa | Marka / tasarım hakkı |
| A19 | Personel Kart metinleri panelin güncel kodundaki özellikleri anlatır (birimler, aylık yükleme talimatı, Excel ile kart açma, silme raporu). Geçiş belgesine göre canlı sistem eski sürümde kalmış olabilir: bu özellikler müşterilere açılmadan site yayınlanmamalı. Kartla ödeme de cihaz bazında açılan, varsayılanı kapalı bir ayardır ve yeni terminal yazılımı ister | Ana sayfa + Personel Kart paneli | İçerik doğruluğu |
| A20 | PAVO cihazının tasarımı, ekranındaki logo ve yazı (fotoğraftan yeniden çizildi) için kullanım izni; temassız okumanın cihazda nereden yapıldığı (K41) | Giriş, ödeme, entegrasyon, stok durakları | Marka / doğruluk |
