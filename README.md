# MOBVEND — 3D web sitesi

Site **tek sayfadır**: ana sayfa, kaydırdıkça kameranın tek bir koyu 3D dünyada ilerlediği **"Bir Ödemenin Yolculuğu"**
deneyimidir (10 durak: Giriş → Ödeme → Personel Kart → Entegrasyon → Telemetri → Stok → Raporlama → Platform → Uygulama alanları → İletişim).
Çözümler, Personel Kart, Hakkımızda, SSS, İletişim ve yasal metinler ana sayfada açılan tam ekran **panellerdir** (`/#cozumler`, `/#sss` …).
Ayrı adresi olan tek bölüm **Blog**'dur (aydınlık "Stüdyo" görünümünde; bkz. DECISIONS K22).

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- three.js + React Three Fiber + drei, sahnelerin tamamı **kodla (prosedürel)** üretilir: dışarıdan model/doku/HDR indirilmez
- Metinler HTML'dir (SEO ve erişilebilirlik); 3D yalnızca arka plandır ve tarayıcıda yüklenir
- WebGL yoksa aynı içerik alt alta, düz zeminde okunur ("akış" düzeni)

Tasarım ve içerik kararları: [`docs/DECISIONS.md`](docs/DECISIONS.md) · Aşama planı ve durak haritası: [`docs/PLAN.md`](docs/PLAN.md)

---

## 1. Kurulum ve çalıştırma

Gereken: Node.js 20.9 veya üstü (GitHub Actions 24 kullanır).

```bash
npm install
npm run dev                    # http://localhost:3000
```

| Komut | Ne yapar |
|---

## 2. İçeriği ve renkleri düzenleme (kod bilgisi gerekmez)

**Tek dosya:** [`src/content/site.config.ts`](src/content/site.config.ts). Dosyada bölümler numaralıdır:

| Bölüm | Neyi değiştirir |
|---|---|
| `site` | Telefon, e-posta, adres, WhatsApp, sosyal medya, OG görseli |
| `panels` | Panellerin adresleri (`/#cozumler` …) ve menüdeki adları |
| `nav` | Üst menü |
| `theme.cine` | **Ana sayfanın renkleri** (koyu "Sinema" paleti) |
| `theme.colors` | Blog ve 404 sayfalarının renkleri (aydınlık "Stüdyo" paleti) |
| `theme.scene` | 3D renkleri: boşluk, ışıklar, otomat gövdesi (grafit), "kil" modeller, ürün kutuları |
| `home` | Ana sayfadaki 9 durağın tüm metinleri, listeler, butonlar; `stats`, `testimonials` aç/kapa; arayüz yazıları (`ui`), alt bilgi (`footer`) |
| `world.cameras` | Her durakta kameranın nerede durduğu ve nereye baktığı (masaüstü + `mobile…`) |
| `world.track` | Kaydırma: bölüm başına kaydırma payı (`span`, ekran yüksekliğinin yüzdesi), durakta dinlenme (`hold`), yumuşaklık (`damp`), kameranın en yüksek hızı (`cruise`, durak/sn), geçişi kendiliğinden tamamlama (`settle`; `enabled: false` kapatır) |
| `world.looks` | Durak başına renk tonu, sis ve pozlama |
| `world.lens`, `world.effects` | Mercek açısı ve fare paralaksı · parlama (bloom) gücü; `effects.enabled: false` kapatır |
| `world.transit` | Geçiş efektleri (K25) — yalnızca kamera duraklar arasında hareket ederken; efekt başına güç (1 = varsayılan, 0 = kapalı): `blur` hareket bulanıklığı · `streaks` toz zerrelerinin ışık çizgisine uzaması · `bank` dönüşte yatış · `bars` sinema şeritleri · `vignette` kenar karartması |
| `world.ambience` | Arka plan canlılığı (K24), katman başına güç (1 = varsayılan, 0 = kapalı): `glyphs` süzülen 3B semboller · `streaks` akan ışık izleri · `grid` zemin ızgarasındaki darbeler ve yayılan halka · `aurora` ufuk perdesi |
| `world.anchors` | 3D sahnelerin dünyadaki konumları |
| `world.facing` | Sahnelerin yönü (radyan). `chart`: raporlama grafiğinin kameraya dörtte üç açıyla durması; veri hattı da buna göre geçer |
| `world.models` | Giriş, ödeme ve entegrasyon duraklarındaki gerçek otomat modeli (`machine`: dosya yolu; `""` = kodla çizilen eski otomat) ve o modelin ölçüleri, terminalin yeri (`machineSpec`); telemetri filosu (`fleet`); raporlama grafikleri (`charts`); raflardaki ürünler (`products`) ve raf düzeni (`machineSpec.shelves`); uygulama alanlarının modeli (`applications`); Personel Kart sahnesi (`wallet`); son duraktaki "M" modeli (`mark`) — bkz. §4, DECISIONS K26–K28 |
| `solutionsPage`, `walletPage`, `aboutPage`, `faqPage`, `contactPage` | Çözümler, Personel Kart, Hakkımızda, SSS ve İletişim panellerinin metinleri (`**kalın**` yazılabilir) |
| `faq` | SSS soruları (SSS paneli + JSON-LD) |

Gizlilik ve çerez politikası metinleri uzun oldukları için ayrı dosyadadır: `src/components/home/panels/PrivacyPanel.tsx`, `CookiesPanel.tsx`.

İpuçları:
- Metinlerde tırnak içindeki yazıyı değiştirin, tırnakları ve virgülleri silmeyin. Kaydettikten sonra `npm run typecheck` hatasızsa dosya geçerlidir.
- İkonlar ad ile yazılır (ör. `"CreditCard"`). Yeni bir ikon için [lucide.dev](https://lucide.dev/icons) adını bulup `src/components/ui/Icon.tsx` listesine ekleyin.
- `testimonials.enabled` **gerçek ve izinli** yorumlar girilmeden `true` yapılmamalı (bkz. DECISIONS K4).
- Kamera değerleri `[x, y, z]` (metre). Küçük adımlarla (0.2–0.5) değiştirip tarayıcıda bakın. Metin ekranın sol altında durduğu için 3D nesne kadrajın sağında / üstünde kalmalıdır.
- Blog yazıları: `src/content/blog/*.mdx` (başlık, tarih, kapak görseli dosyanın başındaki alanlarda).

---

## 3. Ana sayfanın yapısı

```
src/app/
  layout.tsx             <html>/<body>, fontlar, renk değişkenleri, "sahne mi akış mı" betiği
  page.tsx               Ana sayfa: 3D tuval + metin sahnesi + çerçeve + paneller + alt bilgi
  blog/                  Blog (kendi kabuğu: components/layout/SiteShell)

src/components/home/     Metin katmanı (HTML)
  Chapters.tsx           9 bölümün metni (sunucuda render edilir)
  StageController.tsx    Hangi bölümün metni görünür, sayaç, ilerleme çizgisi, geçiş çerçevesi (şeritler)
  Chrome.tsx             Logo, sayaç, sayfa bağlantıları, sağ kenar çizgisi, menü içeriği, alt bilgi
  Overlays.tsx           Paneller ve menü: açma/kapama, adres çubuğu (#…), Esc, odak
  panels/                Çözümler, Personel Kart, Hakkımızda, SSS, İletişim, Gizlilik, Çerez panelleri
  Split.tsx · StageDetails.tsx · Loader.tsx · Cursor.tsx

src/components/three/    3D katmanı (yalnızca tarayıcıda, ayrı parça olarak yüklenir)
  ExperienceLoader.tsx   WebGL kontrolü + dynamic(ssr:false) yükleme
  Experience.tsx         Canvas, kalite seviyesi, kare hızı bekçisi (TierMonitor), durak görünümleri, "hazır" işareti
  CameraRig.tsx          Kaydırma → kamera yolu (CatmullRom), mercek açısı, fare paralaksı, dönüşte yatış
  Effects.tsx            Hareket bulanıklığı + parlama (bloom): three/examples EffectComposer; yalnızca yüksek seviyede
  MotionBlurPass.ts      Kamera hareket bulanıklığı geçişi (derinlikten piksel hızı; three/examples Pass)
  motion.ts              Kameranın kareden kareye hareketi (önceki karenin matrisi, pozlama) — bulanıklık ve toz izleri okur
  scroll-store.ts        <section data-chapter> konumlarından durak ilerlemesi: yumuşak kalkış, hız tavanı, geçişi tamamlama
  ui-store.ts            Açık panel + yükleme ilerlemesi (React dışı küçük durum)
  wallet-store.ts        Personel Kart durağı: öndeki mekân + oynayan adım (sahne ↔ metin)
  quality.ts             Cihaz seviyesi (high/low) ve bütçeler (nokta, paket, toz, sembol, iz sayısı, DPR)
  World.tsx              Tüm durakları bir araya getirir
  parts/                 Yeniden kullanılan parçalar (otomat, terminal, veri hattı, toz, M logosu, zemin…)
                         Arka plan canlılığı (K24): Glyphs + glyph-shapes (semboller), Streaks (izler),
                         Aurora (ufuk perdesi), stage-layout (metne ve nesneye binmeme kuralları)
  stops/                 Her durağın sahnesi ayrı dosyada
```

- **Görünüm ("Sinema", DECISIONS K22):** siyaha yakın boşluk, ACES ton eşleme, durak başına renk tonu ve sis, kameranın yolu boyunca toz zerreleri, parlayan veri hattı. Arka plan canlıdır (DECISIONS K24): her durağın çevresinde konusuna uygun 3B semboller süzülür, uzakta ışık izleri akar, zemin ızgarasında darbeler ve durağın nesnesinden yayılan halka dolaşır, ufukta ışık perdesi dalgalanır; hiçbiri metnin ya da durağın asıl nesnesinin üstüne binmez. Metin ekranın sol altında sabit durur ve yalnızca kamera bir durağa varınca görünür. MOBVEND ürünleri grafit + vurgu mavisi, üçüncü taraf cihazlar tek ton "kil" modeldir.
- **Kaydırma:** tarayıcının kendi kaydırması kullanılır (klavye, ekran okuyucu, bağlantılar `#bize-ulasin` vb. normal çalışır). Her bölüm uzun bir kaydırma payıdır; kamera durakta dinlenir, arada bir sonraki durağa süzülür. Sahne modunda kaydırma çubuğu gizlidir, konumu sağ kenardaki çizgi gösterir.
- **Geçişler (DECISIONS K25):** kamera bir kamera arabası gibi hareket eder: yumuşak kalkar, komşu durağa giderken `world.track.cruise` hızını aşmaz (tekerlek savrulunca sıçramaz), yavaşlayarak oturur. Kaydırma iki durağın arasında bırakılırsa geçiş kendiliğinden tamamlanır (fare / dokunmatik yüzeyde; dokunmatik ekranda değil; her kullanıcı girdisi keser). Uçuş sırasında: hareket bulanıklığı (yalnızca yüksek seviye), ışık çizgisine uzayan toz zerreleri, dönüşte hafif yatış, üstten ve alttan giren sinema şeritleri, kenar karartması. Durakta hepsi sıfırdır.
- **Paneller:** `/#cozumler`, `/#personel-kart`, `/#hakkimizda`, `/#sss`, `/#iletisim`, `/#gizlilik-politikasi`, `/#cerez-politikasi` adresleri ilgili paneli doğrudan açar; Esc ve tarayıcının Geri tuşu kapatır. Panel açıkken 3D çizimi durur.
- **Performans:** düşük seviye cihazlarda (≤4 çekirdek, ≤4 GB bellek, veri tasarrufu, küçük dokunmatik ekran) daha az nokta/paket, durak başına 3 sembol (yüksekte 6), 10 iz (yüksekte 22), ufuk perdesi yok, DPR ≤1.25. FPS kalıcı olarak düşerse `Experience.tsx → TierMonitor` seviyeyi düşürür, ama yalnızca bu gerçekten kare hızı kazandırıyorsa: düşük seviyede kare hızı en az %20 artmazsa (yavaşlığın nedeni tarayıcının kareleri kısmasıdır) yüksek seviyeye geri döner (K25; drei'nin `PerformanceMonitor`'ı artık kullanılmıyor).
- **Hareketi azalt** (`prefers-reduced-motion`): kamera duraklar arasında süzülmez, en yakın durağa atlar; sahne yalnızca kaydırınca yeniden çizilir; metin kaymadan belirir; parlama ve özel imleç kapalıdır; ışık izleri çizilmez, semboller, ızgara ve ufuk perdesi yerinde durur; geçiş efektlerinin (K25) hiçbiri çalışmaz, geçiş kendiliğinden tamamlanmaz.
- **WebGL yok / devre dışı ("akış" düzeni):** 3D hiç yüklenmez; bölümler alt alta, düz koyu zeminde durur, paneller aynen çalışır. JS de yoksa paneller sayfanın sonunda düz metin olarak okunur.
- **Telefon ve dikey ekran:** metin ekranın alt yarısında, 3D üstünde; ek bilgiler "Ayrıntılar" ile alttan açılır, bağlantılar tam ekran menüdedir. Kameralar `mobilePosition` / `mobileTarget` değerlerini kullanır. "Geniş" yerleşim ekran ≥ 64rem genişlikte ve yatayken devreye girer (`globals.css` → `wide:` varyantı ve "SİNEMA" bölümü, `Experience.tsx` → `WIDE`).
- **Yükleme ekranı:** gerçek adımlara bağlı ilerler (3D kodu indi → sahne kuruldu → gölgelendiriciler derlendi); sahne hazır olunca kalkar, en geç 9 sn'de kendiliğinden kaybolur.

## 4. Otomat modelini (.glb) değiştirme

Giriş, ödeme, entegrasyon ve stok duraklarında `public/models/otomat.opt.glb` kullanılır (DECISIONS K26, K29). Yenilemek için:

1. Modeli sıkıştırın (Meshopt önerilir):
   `npx gltfpack -i otomat.glb -o otomat.opt.glb -cc` (geometri Meshopt ile sıkıştırılır; dokular en fazla 2048 px
   tutulmalı, toplam 2–5 MB altı hedeflenmeli). KTX2 doku sıkıştırması (`-tc`) kullanılacaksa yükleyiciye
   KTX2Loader eklenmesi gerekir; şu an eklenmedi.
2. Dosyayı `public/models/otomat.opt.glb` olarak koyun.
3. `site.config.ts` → `world.models.machine: "/models/otomat.opt.glb"`.
4. Model 1 birim = 1 metre ölçeğinde, tabanı y=0'da, ön yüzü +Z yönünde olmalı. Ölçüleri ve MOBVEND terminalinin
   takılacağı yer `world.models.machineSpec`'tedir; terminal taşınırsa `world.anchors.terminal` da aynı değeri almalı.
5. Röntgende saydamlaşan malzemeler ve karanlık sahneye uyarlama katsayıları malzeme adına göre çalışır
   (`src/components/three/parts/ModelMachine.tsx` → `SHELL`, `TUNE`): yeni modelin malzeme adları farklıysa güncelleyin
   (gltfpack'e `-kn -km` verin, adlar korunsun). Dosya yüklenemezse kodla çizilen otomat gösterilir.

Modelin **lisansı** (kendi üretiminiz / satın alınmış / CC0) README'nin 7. bölümüne eklenmelidir.

**Son duraktaki "M"** (`public/models/mobvend-m-v5.opt.glb`, DECISIONS K39) `MOBVEND-Spiral-V5.blend` dosyasından üretilir ve
`world.models.spiral` ile bağlanır. Yenilemek için (Blender 5.3):

1. `blender -b --disable-autoexec MOBVEND-Spiral-V5.blend -P objects-3d/mobvend-m-v5/export_v5.py -- <mutlak yol>/mobvend-m-v5.glb`
   (kaynağı değiştirmez; boruyu seyreltir, şekil anahtarlarını ve animasyonu taşır, her kareyi kaynakla karşılaştırır).
2. `npx gltfpack -i mobvend-m-v5.glb -o mobvend-m-v5.opt.glb -cc -kn -km -vp 16 -vn 12 -vc 12 -af 24`

Biçim ve dönüş dosyadaki klipten okunur; döngünün süreleri `ModelSpiralMark.tsx` → `T`, genişlik ve eğim `parts/stage-layout.ts` → `MARK`.
Modelin içeriği değişince **dosya adı da değişmelidir**: aynı adla yenilenirse tarayıcı önbellekteki eski modeli kullanabilir.

**Yedek "M"** (`public/models/mobvend-m.opt.glb`, DECISIONS K27; yalnızca spiral model yoksa kullanılır) aynı yolla sıkıştırılır (`-cc -kn -km`) ve
`world.models.mark` ile bağlanır; boş bırakılırsa kodla çizilen M gösterilir. Malzeme adları (`M_Cila`, `M_Isik`)
`ModelMark.tsx` tarafından okunur.

**Uygulama alanları** (`public/models/uygulama-alanlari.opt.glb`, DECISIONS K28) da aynı yolla sıkıştırılır ve
`world.models.applications` ile bağlanır. Renkler malzeme adına göre `ModelApplications.tsx` → `FINISH`'ten gelir;
`Terminal_1…6` ve `Firca_*` düğüm adları korunmalıdır.

**Telemetri durağının filosu** (`public/models/filo.opt.glb`, DECISIONS K30) `-cc -kn -km` ile sıkıştırılır ve
`world.models.fleet` ile bağlanır. `Halka_Dis`, `Halka_Ic`, `Cekirdek`, `Lokasyon`, `Yorunge`, `Cihaz` düğüm adları korunmalıdır;
renkler `parts/finish.ts` → `FINISH`'ten gelir.

**Raporlama grafikleri** (`public/models/rapor.opt.glb`, DECISIONS K31) `-cc -kn -km -vpf` ile sıkıştırılır ve `world.models.charts`
ile bağlanır. `-vpf` zorunludur: çubukların boyu ve halkaların doluluğu köşe konumundan hesaplanır. `Kaide`, `Kafes`, `Cubuk`, `Disk`,
`Dugum`, `Tarayici`, `Gosterge`, `Gosterge_Cetvel`, `Gosterge_Ayak`, `Yay_1…3`, `Yay_Uc` düğüm adları korunmalıdır; ölçüler
`ModelCharts.tsx` başındaki sabitlerle aynı olmalıdır.

**Personel Kart** (`public/models/personel-kart.opt.glb`, DECISIONS K32) `-cc -kn -km` ile sıkıştırılır ve `world.models.wallet`
ile bağlanır. Korunması gereken düğüm adları: `Mekan_*`, `Terminal_*`, `Cikis_*`, `Urun_*` (`Spor`, `Fabrika`, `Sirket`), `Kart_On`,
`Kart_Anten`, `Kart_Arka`, `Dilim`, `Halka`, `Koli`, `Bant_Spor`, `Bant_Fabrika`, `Robot_Taban/Kol/Onkol/Bilek`. Adımların süreleri ve
yerleşim `ModelWallet.tsx` başındaki sabitlerdedir. Paneldeki görseller aynı Blender betiğinin çıktısıdır.

**Raflardaki ürünler** (`public/models/urunler.opt.glb`, DECISIONS K29) `-cc -kn -km -noq` ile sıkıştırılır ve
`world.models.products` ile bağlanır. Bir şeridin ürününü değiştirmek için `machineSpec.shelves` → `products` listesindeki adı
değiştirmek yeter; ad, dosyadaki düğüm adıdır. Otomat modeli değişirse raf ölçüleri de güncellenmeli, yaylar `Yaylar` adlı
ayrı düğümde kalmalıdır.

---

## 5. Yayınlama — GitHub Pages (ücretsiz)

Site tamamen statiktir (`output: "export"`). `main` dalına her push'ta `.github/workflows/deploy.yml` siteyi derleyip GitHub Pages'e yayınlar.

**İlk kurulum (bir kez):**
1. GitHub'da **herkese açık (public)** bir depo açın (ücretsiz hesapta Pages yalnızca public depolarda çalışır) ve projeyi `main` dalına gönderin.
2. Depo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Actions** sekmesinde "Deploy to GitHub Pages" iş akışının bitmesini bekleyin (≈ 2–4 dk). Site `https://<kullanıcı>.github.io/<depo>/` adresinde açılır; alt klasör otomatik algılanır.
4. İletişim formu: https://web3forms.com adresinden mesajların gideceği e-posta ile ücretsiz anahtar alın (ayda 250 mesaj), `src/content/site.config.ts` → `site.contactFormKey` alanına yazıp push edin. Anahtar herkese açık olacak şekilde tasarlanmıştır.
5. (İsteğe bağlı) Settings → Secrets and variables → Actions → **Variables**: `GA_ID` (Google Analytics), `SITE_URL` (varsayılan `https://mobvend.com`).

**Alan adını bağlama (mobvend.com):**
1. Settings → Pages → **Custom domain**: `mobvend.com` → Save, ardından **Enforce HTTPS**.
2. Alan adının DNS'inde: `mobvend.com` için GitHub Pages'in A kayıtları (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`), `www` için `<kullanıcı>.github.io` CNAME kaydı. Güncel değerler: GitHub Docs → "Managing a custom domain for your GitHub Pages site".
3. **MX (e-posta) kayıtlarına dokunmayın**; yalnızca A/CNAME değişir.
4. Alan adı bağlandıktan sonra iş akışını bir kez yeniden çalıştırın (Actions → Run workflow): alt klasör öneki kalkar.

**GitHub Pages'te olmayanlar (bilinçli ödünler, bkz. DECISIONS K19):**
- Sunucu tarafı 301 yönlendirme yok. Eski adresler iki yolla karşılanır: tam adresler (`/cozumler/`, `/sss/`, `/iletisim/`, `/anasayfa/`, `/feed/` …) için build sırasında anında yönlendiren sayfalar, kalıplar (`/wp-content/uploads/…`, `/category/…`) için 404 sayfasında tarayıcı yönlendirmesi. Kurallar: `src/lib/legacy-redirects.json`.
- Özel HTTP güvenlik başlıkları gönderilemez (`X-Frame-Options` vb.); yalnızca `Referrer-Policy` meta etiketiyle verilir.
- Görsel optimizasyonu yok: görseller olduğu gibi sunulur (hepsi zaten WebP ve küçük).
- İletişim formu Web3Forms üzerinden gider: mesaj içeriği üçüncü taraf bir hizmetten geçer. Gizlilik politikasında belirtilmelidir **[DOLDURULACAK]**.
- Sınırlar: site ≤ 1 GB, aylık ≈ 100 GB trafik (yumuşak sınır).

### URL'ler

Gerçek adresler: `/`, `/blog/`, `/blog/<yazı>/`, `/blog/feed.xml` (`trailingSlash: true` ile her sayfa `out/<adres>/index.html` olarak üretilir). `sitemap.xml` yalnızca bunları listeler.

| Eski adres | Yeni adres |
|---|---|
| `/cozumler/` | `/#cozumler` |
| `/hakkimizda/` | `/#hakkimizda` |
| `/sss/` | `/#sss` |
| `/iletisim/` | `/#iletisim` |
| `/gizlilik-politikasi/` | `/#gizlilik-politikasi` |
| `/cerez-politikasi/` | `/#cerez-politikasi` |

Eski adresler anında yönlendiren sayfalarla karşılanır. **Bedeli:** bu altı sayfa arama motorlarında artık ayrı sonuç olarak çıkamaz (çapa ayrı sayfa sayılmaz; ayrıntı DECISIONS K22, A14).

---

## 6. Eklenen paketler ve nedenleri

| Paket | Neden |
|---|---|
| `three` | WebGL 3D motoru |
| `@react-three/fiber` | three.js'i React bileşenleriyle kurmak (sahne, kare döngüsü, temizlik) |
| `@react-three/drei` | Hazır yardımcılar: `RoundedBox`, `Environment`/`Lightformer` (HDR indirmeden yansıma), `PerformanceMonitor`, `useGLTF` |
| `maath` | Artık doğrudan kullanılmıyor (K22'de kamera yumuşatması `scroll-store.ts` içine alındı); drei'nin bağımlılığı olduğu için kurulu kalır, `package.json`'dan çıkarılabilir |
| `@types/three` (geliştirme) | TypeScript tipleri |

Parlama (bloom) için yeni paket eklenmedi: `three` ile gelen `three/examples/jsm/postprocessing` kullanılır.

Bundle (15.12.2026 derlemesinde ölçüldü): 3D kodu ayrı bir parça olarak, sayfa metni geldikten sonra yüklenir (1,15 MB ham / 313 KB gzip). Ana sayfa HTML'i altı panelin içeriğini de taşır (305 KB ham / 53 KB gzip); stil dosyası 86 KB ham / 15 KB gzip. Sahnede indirilen model/doku/HDR dosyası yoktur (3D varlık toplamı: 0 MB).

## 7. Lisanslar

| Varlık | Lisans |
|---|---|
| three.js (parlama için kullanılan `three/examples` dosyaları dahil), React Three Fiber, drei, maath, Next.js | MIT |
| Lucide ikonları | ISC |
| Claude Code tasarım skill'leri (`.claude/skills/`: impeccable, ui-ux-pro-max, design-taste-frontend) | Apache-2.0 / MIT / MIT — yalnızca geliştirme aracı, siteye girmez; ayrıntı `docs/SKILLS.md` |
| IBM Plex Sans, IBM Plex Mono fontları (next/font ile derlemede indirilir, siteyle birlikte yerel olarak sunulur) | SIL Open Font License 1.1 |
| 3D sahneler, sahne gölgelendiricileri, terminal ekranı çizimi | Bu projede yazıldı (prosedürel) |
| MOBVEND logosu, ödeme kuruluşu ve otomat markası logoları | İlgili marka sahiplerinin tescilli işaretleri — eski sitedekiyle aynı kullanım |
| Otomat modeli ve render'ları (`public/models/otomat.opt.glb`, `public/images/otomat/`) | Bu proje için Blender'da üretildi (dokular dahil); üzerindeki yazılar Inter (SIL OFL 1.1). Cihazın üzerindeki MAGMA logosu marka sahibinin tescilli işaretidir. Referans otomat fotoğraflarının kaynağı ve tasarım hakkı **[DOLDURULACAK]** |
| PAVO ödeme cihazı modeli (`public/models/pavo.opt.glb`) | Bu proje için Blender'da, site sahibinin verdiği üç cihaz fotoğrafından üretildi; ekran görüntüsü ve simgeler kodla yeniden çizildi, yazısı Inter (SIL OFL 1.1). Cihazın tasarımı ve PAVO logosu hak sahibine aittir; fotoğrafların kaynağı ve kullanım izni **[DOLDURULACAK]** |
| Kredi kartı modeli (`public/models/kredi-karti.opt.glb`) | Bu proje için Blender'da üretildi (dokusu kodla çizildi); banka, kart kuruluşu ya da gerçek bir kart örnek alınmadı |
| 3D "M" spirali modeli (`public/models/mobvend-m-v5.opt.glb`) ve altındaki logo yazısı (`public/images/mobvend-yazi.webp`) | Site sahibinin verdiği `MOBVEND-Spiral-V5.blend` dosyasından; işaret MOBVEND'e aittir. Dosyayı üreten ve kullanım hakkı **[DOLDURULACAK]** |
| Yedek 3D "M" modeli (`public/models/mobvend-m.opt.glb`) | Bu proje için Blender'da, logonun kendi geometrisinden üretildi (doku dahil); işaret MOBVEND'e aittir |
| Uygulama alanları modeli (`public/models/uygulama-alanlari.opt.glb`) | Bu proje için Blender'da üretildi (dokular dahil); gerçek bir markanın cihazı ya da aracı örnek alınmadı |
| Personel Kart modeli (`public/models/personel-kart.opt.glb`) ve görselleri (`public/images/personel-kart/`) | Bu proje için Blender'da üretildi (dokular dahil); gerçek bir marka, kişi ya da kart örnek alınmadı. Karttaki "M" MOBVEND'e aittir |
| Telemetri filosu modeli (`public/models/filo.opt.glb`) | Bu proje için Blender'da üretildi; dokusu ve markası yok |
| Raporlama grafikleri modeli (`public/models/rapor.opt.glb`) | Bu proje için Blender'da üretildi; dokusu ve markası yok |
| Ürün modelleri (`public/models/urunler.opt.glb`) | Bu proje için Blender'da üretildi; ambalaj grafikleri kodla çizildi. Marka, yazı ve gerçek ürün taklidi yok |
| Fotoğraflar (`about-*`, `home-slide-*`, kart tipi görselleri, terminal fotoğrafı, video) | **[DOLDURULACAK]** — eski siteden aynen kopyalandı; kaynak ve lisansları site sahibince doğrulanmalı (DECISIONS A9) |

3D sahnede telifli model, doku, font veya müzik kullanılmamıştır. Sitede ses/müzik yoktur.
