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
| A13 | İletişim formu mesajları artık Web3Forms (üçüncü taraf, yurt dışı) üzerinden iletiliyor; gizlilik politikası / KVKK aydınlatma metninde belirtilmesi gerekir. Metin yazılmadı **[DOLDURULACAK]** | İletişim, Gizlilik Politikası | KVKK |
