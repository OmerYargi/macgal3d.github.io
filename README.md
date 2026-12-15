# MOBVEND — 3D web sitesi

Ana sayfa, kaydırdıkça kameranın tek bir 3D dünyada ilerlediği **"Bir Ödemenin Yolculuğu"** deneyimidir
(9 durak: Giriş → Ödeme → Entegrasyon → Telemetri → Stok → Raporlama → Platform → Uygulama alanları → İletişim).
Alt sayfalar (Çözümler, Hakkımızda, SSS, İletişim, Blog, yasal metinler) aynı tasarım dilinde, 2D'dir.

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- three.js + React Three Fiber + drei, sahnelerin tamamı **kodla (prosedürel)** üretilir: dışarıdan model/doku/HDR indirilmez
- Metinler HTML'dir (SEO ve erişilebilirlik); 3D yalnızca arka plandır ve tarayıcıda yüklenir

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
| `nav` | Üst menü |
| `theme.colors` | **Tüm arayüz renkleri** (CSS ve 3D sahne aynı değerleri kullanır) |
| `theme.scene` | 3D malzeme renkleri: otomat gövdesi (grafit), "kil" modeller, ürün kutuları |
| `home` | Ana sayfadaki 9 durağın tüm metinleri, listeler, butonlar; `stats`, `testimonials` aç/kapa; metnin sağda/solda yeri (`layout`) |
| `world.cameras` | Her durakta kameranın nerede durduğu ve nereye baktığı (masaüstü + `mobile…`) |
| `world.anchors` | 3D sahnelerin dünyadaki konumları |
| `world.models.machine` | Gerçek otomat modeli eklemek için (bkz. §4) |
| `solutionsPage`, `aboutPage` | Çözümler ve Hakkımızda sayfalarının metinleri (`**kalın**` yazılabilir) |
| `faq` | SSS soruları (SSS sayfası + JSON-LD) |

İpuçları:
- Metinlerde tırnak içindeki yazıyı değiştirin, tırnakları ve virgülleri silmeyin. Kaydettikten sonra `npm run typecheck` hatasızsa dosya geçerlidir.
- İkonlar ad ile yazılır (ör. `"CreditCard"`). Yeni bir ikon için [lucide.dev](https://lucide.dev/icons) adını bulup `src/components/ui/Icon.tsx` listesine ekleyin.
- `testimonials.enabled` **gerçek ve izinli** yorumlar girilmeden `true` yapılmamalı (bkz. DECISIONS K4).
- Kamera değerleri `[x, y, z]` (metre). Küçük adımlarla (0.2–0.5) değiştirip tarayıcıda bakın.
- Blog yazıları: `src/content/blog/*.mdx` (başlık, tarih, kapak görseli dosyanın başındaki alanlarda).

---

## 3. 3D deneyimin yapısı

```
src/components/three/
  ExperienceLoader.tsx   WebGL kontrolü + dynamic(ssr:false) yükleme; WebGL yoksa ızgaralı düz zemin yedeği (CSS)
  Experience.tsx         Canvas, kalite seviyesi, PerformanceMonitor, AdaptiveDpr, hareketi azalt modu
  CameraRig.tsx          Kaydırma → kamera yolu (CatmullRom), fare paralaksı, maath yumuşatma
  scroll-store.ts        Sayfadaki <section data-stop-index> konumlarından sürekli durak ilerlemesi
  quality.ts             Cihaz seviyesi (high/low) ve bütçeler (nokta, paket sayısı, DPR)
  World.tsx              Tüm durakları bir araya getirir
  parts/                 Yeniden kullanılan parçalar (otomat, terminal, veri hattı, M logosu, zemin…)
  stops/                 Her durağın sahnesi ayrı dosyada
```

- **Görünüm ("Stüdyo", DECISIONS K21):** aydınlık zemin, `NeutralToneMapping`, açık ortam ışığı, ızgaralı zemin ve yumuşak temas gölgeleri. Post-processing (bloom, vinyet) ve yıldız yoktur. MOBVEND ürünleri grafit + vurgu mavisi, üçüncü taraf cihazlar tek ton "kil" modeldir.
- **Kaydırma:** tarayıcının kendi kaydırması kullanılır (klavye, ekran okuyucu, bağlantılar `#bize-ulasin` vb. normal çalışır). Kamera, metin bölümlerinin ekrandaki konumuna göre hareket eder.
- **Performans:** düşük seviye cihazlarda (≤4 çekirdek, ≤4 GB bellek, veri tasarrufu, küçük dokunmatik ekran) daha az nokta/paket, DPR ≤1.25. FPS düşerse `PerformanceMonitor` seviyeyi otomatik düşürür.
- **Hareketi azalt** (`prefers-reduced-motion`): kamera duraklar arasında süzülmez, en yakın durağa atlar; sahne yalnızca kaydırınca yeniden çizilir; animasyonlar durur.
- **WebGL yok / devre dışı:** 3D hiç yüklenmez, aynı aydınlık zemin ince bir ızgarayla gösterilir; tüm içerik aynen okunur.
- **Telefon ve dikey ekran:** 3D her bölümün başındaki pencerede, metin altında durur; kameralar `mobilePosition` / `mobileTarget` değerlerini kullanır. "Yan yana" yerleşim ekran ≥ 64rem genişlikte ve yatayken devreye girer (`globals.css` → `wide:` varyantı, `Experience.tsx` → `WIDE`).
- **Yükleme ekranı:** SSR ile gelir; sahne ilk kareleri çizince kalkar, en geç 2,4 sn'de kendiliğinden kaybolur.

## 4. Gerçek bir 3D model (.glb) ekleme

1. Modeli sıkıştırın (Meshopt önerilir):
   `npx gltfpack -i otomat.glb -o otomat.opt.glb -cc` (geometri Meshopt ile sıkıştırılır; dokular en fazla 2048 px
   tutulmalı, toplam 2–5 MB altı hedeflenmeli). KTX2 doku sıkıştırması (`-tc`) kullanılacaksa yükleyiciye
   KTX2Loader eklenmesi gerekir; şu an eklenmedi.
2. Dosyayı `public/models/otomat.opt.glb` olarak koyun.
3. `site.config.ts` → `world.models.machine: "/models/otomat.opt.glb"`.
4. Model 1 birim = 1 metre ölçeğinde ve tabanı y=0'da olmalı. Prosedürel otomat yerine bu model gösterilir
   (`src/components/three/parts/GltfModel.tsx`; Draco kullanılacaksa dosyadaki not izlenmeli).

Modelin **lisansı** (kendi üretiminiz / satın alınmış / CC0) README'nin 7. bölümüne eklenmelidir.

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
- Sunucu tarafı 301 yönlendirme yok. Eski WordPress adresleri iki yolla karşılanır: tam adresler (`/anasayfa/`, `/hakkımızda/`, `/feed/` …) için build sırasında anında yönlendiren sayfalar, kalıplar (`/wp-content/uploads/…`, `/category/…`) için 404 sayfasında tarayıcı yönlendirmesi. Kurallar: `src/lib/legacy-redirects.json`.
- Özel HTTP güvenlik başlıkları gönderilemez (`X-Frame-Options` vb.); yalnızca `Referrer-Policy` meta etiketiyle verilir.
- Görsel optimizasyonu yok: görseller olduğu gibi sunulur (hepsi zaten WebP ve küçük).
- İletişim formu Web3Forms üzerinden gider: mesaj içeriği üçüncü taraf bir hizmetten geçer. Gizlilik politikasında belirtilmelidir **[DOLDURULACAK]**.
- Sınırlar: site ≤ 1 GB, aylık ≈ 100 GB trafik (yumuşak sınır).

### URL'ler

Sayfa adresleri değişmedi (`/`, `/cozumler/`, `/hakkimizda/`, `/sss/`, `/iletisim/`, `/blog/…`, yasal sayfalar); `trailingSlash: true` ile her sayfa `out/<adres>/index.html` olarak üretilir. `sitemap.xml`, `robots.txt`, canonical ve OG etiketleri eski siteyle aynı şekilde üretilir.

---

## 6. Eklenen paketler ve nedenleri

| Paket | Neden |
|---|---|
| `three` | WebGL 3D motoru |
| `@react-three/fiber` | three.js'i React bileşenleriyle kurmak (sahne, kare döngüsü, temizlik) |
| `@react-three/drei` | Hazır yardımcılar: `RoundedBox`, `Environment`/`Lightformer` (HDR indirmeden yansıma), `PerformanceMonitor`, `AdaptiveDpr`, `useGLTF` |
| `maath` | Kare hızından bağımsız yumuşak kamera hareketi (`easing.damp3`) |
| `@types/three` (geliştirme) | TypeScript tipleri |

Bundle: 3D kodu ayrı bir parça olarak, sayfa metni geldikten sonra yüklenir (1,14 MB ham / 311 KB gzip; 14.12.2026 derlemesinde ölçüldü). Sahnede indirilen model/doku/HDR dosyası yoktur (3D varlık toplamı: 0 MB).

## 7. Lisanslar

| Varlık | Lisans |
|---|---|
| three.js, React Three Fiber, drei, maath, Next.js | MIT |
| Lucide ikonları | ISC |
| Claude Code tasarım skill'leri (`.claude/skills/`: impeccable, ui-ux-pro-max, design-taste-frontend) | Apache-2.0 / MIT / MIT — yalnızca geliştirme aracı, siteye girmez; ayrıntı `docs/SKILLS.md` |
| IBM Plex Sans, IBM Plex Mono fontları (next/font ile derlemede indirilir, siteyle birlikte yerel olarak sunulur) | SIL Open Font License 1.1 |
| 3D sahneler, sahne gölgelendiricileri, terminal ekranı çizimi | Bu projede yazıldı (prosedürel) |
| MOBVEND logosu, ödeme kuruluşu ve otomat markası logoları | İlgili marka sahiplerinin tescilli işaretleri — eski sitedekiyle aynı kullanım |
| Fotoğraflar (`about-*`, `home-slide-*`, kart tipi görselleri, terminal fotoğrafı, video) | **[DOLDURULACAK]** — eski siteden aynen kopyalandı; kaynak ve lisansları site sahibince doğrulanmalı (DECISIONS A9) |

3D sahnede telifli model, doku, font veya müzik kullanılmamıştır. Sitede ses/müzik yoktur.
