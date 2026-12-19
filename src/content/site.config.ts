/**
 * ============================================================================
 *  MOBVEND — TEK DÜZENLEME DOSYASI
 * ============================================================================
 *  Sitedeki metinler, iletişim bilgileri, renkler ve 3D kamera noktaları bu dosyadadır.
 *  Kod bilmeden düzenlemek için:
 *    • Tırnak içindeki metinleri değiştirin ("..." işaretlerini silmeyin).
 *    • Renkleri #RRGGBB biçiminde yazın.
 *    • Değişiklikten sonra `npm run dev` ile kontrol edin, yayın için `npm run build`.
 *  Site TEK SAYFADIR (bkz. docs/DECISIONS.md → K22): Çözümler, Hakkımızda, SSS, İletişim ve
 *  hukuki metinler ana sayfada açılan panellerdir; yalnızca Blog ayrı sayfadır.
 *  Uzun hukuki metinler `src/components/home/panels/` altında, blog yazıları
 *  `src/content/blog/*.mdx` içindedir.
 *
 *  İkon adları: https://lucide.dev/icons adresindeki adlar (ör. "CreditCard").
 *  Kullanılabilen adlar `src/components/ui/Icon.tsx` içinde listelidir.
 * ============================================================================
 */

/* -------------------------------------------------------------------------- */
/*  Tipler (dokunmanıza gerek yok)                                            */
/* -------------------------------------------------------------------------- */

/** [x, y, z] — 3D dünyada bir nokta. y yukarı, z ekrana doğru. */
export type Vec3 = readonly [number, number, number];

export type StopKey =
  | "hero"
  | "payment"
  | "wallet"
  | "integration"
  | "telemetry"
  | "stock"
  | "reports"
  | "platform"
  | "applications"
  | "contact";

export type StopCamera = {
  /** Kameranın durduğu nokta */
  position: Vec3;
  /** Kameranın baktığı nokta */
  target: Vec3;
  /** Dar/dikey ekranlarda (telefon) kullanılacak konum ve bakış (yoksa yukarıdakiler kullanılır) */
  mobilePosition?: Vec3;
  mobileTarget?: Vec3;
};

/* -------------------------------------------------------------------------- */
/*  1) Şirket ve iletişim bilgileri                                           */
/* -------------------------------------------------------------------------- */

export const site = {
  name: "MOBVEND",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://mobvend.com",
  title: "MOBVEND — Akıllı Otomat Ödeme, Telemetri ve Uzaktan Yönetim",
  tagline: "Otomatlarınızı uzaktan, kazancınızı yakından takip edin.",
  description:
    "Otomatlarınız için akıllı ödeme terminali, telemetri, uzaktan yönetim ve stok takibi. Sahadaki tüm cihazlarınızı tek panelden yönetin.",
  company: "SOFİ PROJE LOJİSTİK SAN. VE DIŞ TİC. LTD. ŞTİ.",
  address: "Mehmet Akif Mah. 1.Kılavuz Sk. Zümrüdü Anka Blok No:24/2 Küçükçekmece/ İstanbul",
  // Yapısal veri (Google) için adres parçaları
  addressParts: {
    street: "Mehmet Akif Mah. 1.Kılavuz Sk. Zümrüdü Anka Blok No:24/2",
    locality: "Küçükçekmece",
    region: "İstanbul",
    country: "TR",
  },
  geo: { lat: 41.0606993, lng: 28.8050564 },
  mapsUrl: "https://www.google.com/maps?cid=1849571408077056446",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=41.0606993%2C28.8050564",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3008.379374383822!2d28.805056399999998!3d41.0606993!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14caa5989ad57635%3A0x19aaff656d26e9be!2zTWVobWV0IEFraWYsIDEgS8SxbGF2dXogU29rLiBObzoyNCwgMzQzMDcgS8O8w6fDvGvDp2VrbWVjZS_EsHN0YW5idWw!5e0!3m2!1str!2str!4v1791136073838!5m2!1str!2str",
  phoneDisplay: "0 549 772 14 77",
  phoneIntl: "+90 549 772 14 77",
  phoneHref: "tel:+905497721477",
  whatsappHref: "https://wa.me/905497721477",
  email: "info@mobvend.com",
  /**
   * İletişim formu: site statik (GitHub Pages) olduğu için mesajlar Web3Forms üzerinden e-postaya iletilir.
   * Anahtar https://web3forms.com adresinde, mesajların gideceği e-posta (ör. info@mobvend.com) girilerek ücretsiz alınır
   * (ayda 250 mesaj). Bu anahtar herkese açık olacak şekilde tasarlanmıştır; gizli değildir, koda yazılabilir.
   * Boş bırakılırsa form, ziyaretçiye e-posta adresine doğrudan yazmasını söyler.
   */
  contactFormKey: "", // [DOLDURULACAK]
  /** Paylaşım (Open Graph) görseli — public/ altındaki yol */
  ogImage: { url: "/images/temassiz.webp", width: 512, height: 512, alt: "MOBVEND Akıllı Ödeme Terminali" },
} as const;

/**
 * Ana sayfada açılan paneller (eski alt sayfalar). `id` adres çubuğundaki çapadır:
 * mobvend.com/#cozumler paneli doğrudan açar. Eski adresler (/cozumler/ vb.) buraya yönlendirilir
 * (src/lib/legacy-redirects.json).
 */
export const panels = {
  solutions: { id: "cozumler", label: "Çözümler" },
  wallet: { id: "personel-kart", label: "Personel Kart" },
  about: { id: "hakkimizda", label: "Hakkımızda" },
  faq: { id: "sss", label: "SSS" },
  contact: { id: "iletisim", label: "İletişim" },
  privacy: { id: "gizlilik-politikasi", label: "Gizlilik Politikası" },
  cookies: { id: "cerez-politikasi", label: "Çerez Politikası" },
} as const;
export type PanelKey = keyof typeof panels;

/**
 * Üst menü (sıra burada belirlenir). "/#..." adresleri ana sayfadaki paneli açar.
 * `wide`: Blog başlığında yalnızca geniş ekranda (≥ 1280 px) görünür; dar masaüstünde satıra sığmaz.
 */
export const nav: readonly { label: string; href: string; wide?: boolean }[] = [
  { label: "Ana Sayfa", href: "/" },
  { label: panels.solutions.label, href: `/#${panels.solutions.id}` },
  { label: panels.wallet.label, href: `/#${panels.wallet.id}`, wide: true },
  { label: panels.about.label, href: `/#${panels.about.id}` },
  { label: panels.faq.label, href: `/#${panels.faq.id}` },
  { label: "Blog", href: "/blog/" },
  { label: panels.contact.label, href: `/#${panels.contact.id}` },
];

/* -------------------------------------------------------------------------- */
/*  2) Renkler — hem sayfalar hem 3D dünya buradan okur                         */
/* -------------------------------------------------------------------------- */

/**
 * İki palet vardır:
 *  • `colors` — "Stüdyo" (K21): aydınlık zemin. BLOG ve 404 sayfaları bunu kullanır.
 *  • `cine`   — "Sinema" (K22): ANA SAYFA. Siyaha yakın zemin, sıcak kırık beyaz yazı, TEK vurgu rengi
 *    (logonun mavisi; koyu zeminde okunsun diye bir kademe açık). Anahtarlar `colors` ile aynıdır:
 *    ana sayfada aynı CSS değişkenlerinin (--c-…) üzerine yazılır (src/app/layout.tsx).
 * Logo gradyanı (#00E4FC → #00B3FF → #006BEF) yalnızca logonun kendisinde yaşar (src/lib/brand-mark.ts).
 * Kontrastlar (WCAG AA) — Stüdyo: body/paper 7,1:1 · muted/paper 4,9:1 · primary/paper 5,4:1.
 * Sinema (hesaplandı): ink/paper 17,5:1 · body/paper 10,6:1 · muted/paper 6,7:1 · primary/paper 6,1:1;
 *   panel yüzeyinde (surface) body 10,0:1 · muted 6,3:1. Dolu düğmede yazı zemin rengidir (paper/primary 6,1:1);
 *   beyaz yazı kullanılmaz (beyaz/primary 3,3:1, AA'yı geçmez).
 */
export const theme = {
  cine: {
    /** Zeminler: sayfa ve 3D boşluk · panel/kart yüzeyi · ikincil (çökük) zemin */
    paper: "#05070B",
    surface: "#0C1017",
    sunken: "#121824",
    /** Yazı: başlıklar · üzerine gelince (en açık) · gövde · ikincil */
    ink: "#F1EFEA",
    ink2: "#FFFFFF",
    body: "#B7BCC6",
    muted: "#8E95A3",
    /** Tek vurgu rengi (düğme zemini, etkin durum, bağlantı). Düğme yazısı zemin rengidir (koyu). */
    primary: "#3D8BFF",
    primaryDark: "#6FA9FF",
    primarySoft: "#10233F",
    primaryOnDark: "#8FC1FF",
    /** Durum renkleri — yalnızca anlam taşıdığı yerde */
    alert: "#FF6B88",
    success: "#35D49C",
    warn: "#F0A93B",
    mist: "#8E95A3",
  },
  colors: {
    /** Zeminler: sayfa ve 3D stüdyo zemini · kart/form yüzeyi · ikincil (çökük) zemin */
    paper: "#F4F5F7",
    surface: "#FFFFFF",
    sunken: "#E9ECF1",
    /** Mürekkep: başlıklar ve koyu bölümler (footer, bant) · koyu bölümdeki ikinci ton */
    ink: "#0B1426",
    ink2: "#15233D",
    /** Açık zemindeki metinler: gövde · ikincil (etiket, alt yazı) */
    body: "#46536B",
    muted: "#5F6B80",
    /** Tek vurgu rengi: buton, bağlantı, etkin durum, 3D veri hatları */
    primary: "#0A5BE0",
    primaryDark: "#0847B8",
    /** Vurgunun açık tonu (seçim, ince zemin) ve koyu zeminde okunur tonu */
    primarySoft: "#E3ECFC",
    primaryOnDark: "#7FB2FF",
    /** Durum renkleri — yalnızca anlam taşıdığı yerde: kritik/hata · onay · azalıyor */
    alert: "#D21F4C",
    success: "#12805C",
    warn: "#C7861A",
    /** Koyu zemindeki ikincil metin */
    mist: "#A8B3C7",
  },
  /**
   * 3D sahnenin TÜM renkleri (yalnızca three bileşenleri okur; arayüz paletlerinden bağımsızdır).
   * Dünya karanlık bir sahnedir (K22): nesneler boşlukta, kenar ışıklarıyla okunur. Ana otomat mat grafit;
   * üçüncü taraf otomatlar ve uygulama alanı maketleri koyu "kil" (tek ton). Sahnede ışıyan şeyler
   * MOBVEND'e aittir: terminal ekranı, otomatın vitrini ve tüm durakları bağlayan mavi veri hattı ("iplik").
   */
  scene: {
    /** Boşluk: tuvalin zemini (theme.cine.paper ile aynı tutun; durak tonları world.looks içinde) */
    void: "#05070B",
    /** Koyu gövde ve ekran zemini (terminal kasası, ekran dokuları, vitrin içi gölgeler) */
    ink: "#0A0F1A",
    /** Işıklı yüzey beyazı (LED şeritler, ekran çizgileri, düğümler) */
    surface: "#FFFFFF",
    /** Karanlık zemindeki ince çizgiler: ölçü ızgarası, halka, kılavuz çizgisi, toz */
    line: "#B9C6DA",
    /** Veri hattı ("iplik"), terminal ekranı ve onun koyu/açık tonları */
    primary: "#2F7BFF",
    primaryDark: "#0A4FD0",
    primaryOnDark: "#8FC1FF",
    /** Durum renkleri (stok uyarısı, arıza, onay) */
    alert: "#FF3D62",
    success: "#2BD79B",
    warn: "#F0A93B",
    mist: "#A8B3C7",
    /** Işıklar: ana ışık (soğuk beyaz) · karşı kenar ışığı · gökyüzü dolgusu · zemindeki ışık havuzu */
    key: "#EAF1FF",
    rim: "#8FC1FF",
    sky: "#7F93B5",
    pool: "#5E8FD8",
    /** Yansımalardaki karanlık stüdyo kubbesi */
    dome: "#0B1019",
    /** MOBVEND otomatının gövdesi ve iç paneli */
    graphite: "#222B3C",
    graphiteInset: "#2E394E",
    /** Üçüncü taraf cihaz maketleri (koyu kil) ve gölge tonu · metal parçalar */
    clay: "#4A566B",
    clayShade: "#3A4558",
    steel: "#6E7B91",
    chrome: "#DCE4EF",
    /** Otomat içi aydınlık arka duvar (üst → alt) */
    interior: ["#E4ECF8", "#9FB1CC"],
    /** Raftaki ürünlerin renk seti (marka/ürün taklidi yok; yalnızca renk) */
    products: ["#2F7BFF", "#8FC1FF", "#F4F5F7", "#15233D", "#E8A33D", "#D9644A", "#3F9E7C"],
    /** Kil otomatlardaki ürünler (tek ton) */
    productsClay: ["#6E7B91", "#56627A", "#3F4A60"],
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  3) Ana sayfa — 3D yolculuğun durakları                                     */
/*     Sıra = kaydırma sırası. Her durak bir HTML bölümü + bir kamera noktasıdır. */
/* -------------------------------------------------------------------------- */

export const home = {
  metaTitle: "MOBVEND — Akıllı Otomat Ödeme, Telemetri ve Uzaktan Yönetim",

  hero: {
    id: "giris",
    titleLead: "Otomatlarınızı",
    rotatingWords: ["akıllandırıyoruz", "yönetiyoruz", "dijitalleştiriyoruz"],
    text: "Sahadaki tüm cihazlarınızı anlık takip edin, veriye dayalı raporlarla verimliliğinizi artırın ve satışlarınızı büyütün.",
    primaryCta: { label: "Hemen Başlayın", href: "#iletisim" },
    secondaryCta: { label: "MOBVEND'i Keşfet", href: "#home-explore" },
    scrollHint: "Kaydırarak keşfedin",
  },

  payment: {
    // Eski sitedeki "#home-explore" çapası korunur
    id: "home-explore",
    eyebrow: "Ödeme Sistemleri",
    title: "Tüm ödeme yöntemlerini tek cihazda birleştirin",
    text: "QR kod, temassız (NFC), manyetik ve çipli kart, İstanbulkart ve TROY desteği.",
    capabilities: ["Temassız / NFC", "QR Kod", "Çipli & Manyetik", "İstanbulkart", "TROY"],
    paymentsLabel: "MOBVEND en yaygın ödeme yöntemlerini destekler",
    payments: [
      { name: "Mastercard", src: "/images/pay-mastercard.webp" },
      { name: "Visa", src: "/images/pay-visa.webp" },
      { name: "Troy", src: "/images/pay-troy.webp" },
      { name: "Multinet", src: "/images/pay-multinet.webp" },
      { name: "Google Pay", src: "/images/pay-g-pay.webp" },
      { name: "Apple Pay", src: "/images/pay-apple-pay.webp" },
    ],
  },

  /**
   * Personel Kart ("Cüzdan") — K32. Metinlerin kaynağı: MOBVEND panelinin Cüzdan modülü (mobvend-main).
   * `venues` sırası 3D sahnedeki mekân sırasıdır (spor salonu, fabrika, şirket); `steps` sahnedeki dört adımla eş zamanlı yanar.
   */
  wallet: {
    id: "kart-bakiye",
    eyebrow: "Personel Kart",
    title: "Kişiye özel kart, sizin belirlediğiniz bakiye",
    text: "Her kişiye kendi kartını tanımlayın, içine bakiye yükleyin. Kart otomatta okutulur, tutar bakiyeden düşer.",
    venuesLabel: "Kullanım alanı",
    venues: [
      { key: "gym", label: "Spor salonu", text: "Cüzdan evde kalsın: su ve atıştırmalık, karttaki bakiyeden alınır." },
      { key: "factory", label: "Fabrika", text: "Birimlere aylık yükleme talimatı verin; seçtiğiniz gün ve saatte kartlara yüklensin." },
      { key: "office", label: "Şirket", text: "Kartları departmanlara ayırın; yükleme ve harcamayı birim birim görün." },
    ],
    stepsLabel: "Kart nasıl çalışır?",
    steps: [
      { title: "Tanımla", text: "Kartı kişiye tanımlayın" },
      { title: "Yükle", text: "Bakiyeyi panelden yükleyin" },
      { title: "Okut", text: "Kart okutulur, tutar bakiyeden düşer" },
      { title: "Takip et", text: "Her hareketi panelde görün" },
    ],
    cta: { label: "Personel Kart'ı İnceleyin", href: "#personel-kart" },
  },

  integration: {
    id: "entegrasyon",
    eyebrow: "Entegrasyon Ağı",
    title: "Sektörün lider otomat markalarıyla tam uyumlu",
    text: "Tercih ettiğiniz otomat markası ne olursa olsun, MOBVEND mevcut cihazlarınıza entegre olur.",
    brandsLabel: "Uyumlu otomat markaları",
    brands: [
      { name: "Jofemar", src: "/images/jofemar.webp", w: 500, h: 149 },
      { name: "Flymax", src: "/images/flymax.webp", w: 500, h: 186 },
      { name: "Magmavend", src: "/images/magmavend.webp", w: 500, h: 105 },
      { name: "Jetinno", src: "/images/jetinnomachine.webp", w: 500, h: 130 },
      { name: "Jiangsu Baixue", src: "/images/vcmvending.webp", w: 500, h: 72 },
    ],
    specs: [
      { label: "Otomat bağlantısı", value: "MDB protokolü" },
      { label: "Arayüzler", value: "Ethernet · USB · RS232" },
      { label: "Standart kurulum", value: "1–2 iş günü" },
      { label: "Yazılım güncellemesi", value: "Uzaktan (OTA)" },
    ],
  },

  telemetry: {
    id: "telemetri",
    eyebrow: "Telemetri & Uzaktan Yönetim",
    title: "Sahadaki gücünüz kontrol altında",
    text: "Cihazlarınızın durumunu gerçek zamanlı izleyin. Arızaları anında tespit edin, uzaktan müdahale edin ve çoklu lokasyonları tek panelden yönetin.",
    capabilities: ["Gerçek zamanlı izleme", "Anlık arıza tespiti", "Uzaktan müdahale", "Çoklu lokasyon"],
  },

  /**
   * Rakamlarla MOBVEND. Kaynak: eski sitenin "Satış Analitiği" bölümü.
   * DOĞRULAMA GEREKLİ (bkz. docs/DECISIONS.md → K5). Gizlemek için enabled: false yapın.
   */
  stats: {
    enabled: true,
    label: "Rakamlarla MOBVEND",
    items: [
      { value: "3000+", label: "Aktif cihaz", text: "Sahadaki 3000’i aşkın akıllı cihazla 7/24 kesintisiz operasyon gücü sunuyoruz" },
      { value: "3M+", label: "İşlem hacmi", text: "3 milyonu aşan güvenli ve hızlı işlemle satışlarınıza ivme kazandırıyoruz" },
      { value: "300K+", label: "Stok ürünü", text: "Akıllı depo sistemlerimiz sayesinde yüz binlerce ürünün anlık takibini sağlıyoruz" },
    ],
  },

  stock: {
    id: "stok",
    eyebrow: "Envanter & Stok Takibi",
    title: "Boşalan ürünleri zamanında yenileyin",
    text: "Stok seviyelerini anlık takip edin, otomatik uyarılarla boşalan ürünleri zamanında yenileyin ve detaylı raporlarla operasyonunuzu optimize edin.",
    note: "Cihazlardaki ürün durumunu anlık takip edin; akıllı depo yönetimiyle gereksiz saha ziyaretlerini önleyip maliyetleri düşürün.",
    capabilities: ["Anlık stok takibi", "Otomatik uyarılar", "Detaylı raporlar"],
  },

  reports: {
    id: "raporlama",
    eyebrow: "Finansal Raporlama",
    titleLead: "Şeffaf ve Detaylı",
    titleHighlight: "Finansal Raporlama",
    text: "Ödeme süreçlerindeki her adımı güvenle ve şeffaflıkla takip edin. Gelişmiş filtreleme özellikleriyle işlemlerinizi tarih, ödeme yöntemi veya cihaz bazında saniyeler içinde listeleyerek finansal raporlarınızı hızla oluşturun.",
    filtersLabel: "Filtrele",
    filters: [
      { icon: "CalendarRange", label: "Tarih" },
      { icon: "CreditCard", label: "Ödeme yöntemi" },
      { icon: "MonitorSmartphone", label: "Cihaz" },
    ],
    insights: [
      { icon: "Clock", title: "Saatlik satış dağılımı", text: "Müşterilerinizin yoğun olduğu saat dilimlerini tek bakışta görün." },
      { icon: "Gauge", title: "Ölçülebilir performans", text: "Cihaz ve lokasyon bazında satışları karşılaştırın." },
      { icon: "TrendingUp", title: "Sürdürülebilir gelir", text: "Ürün ve dolum kararlarınızı veriye dayandırın." },
    ],
    disclaimer: "3D grafikler temsilîdir; gerçek veri içermez.",
    link: { label: "Çözümleri inceleyin", href: "#cozumler" },
  },

  platform: {
    id: "platform",
    eyebrow: "MOBVEND Platformu",
    title: "Üç modül, tek platform.",
    text: "Ödeme, telemetri ve stok verileriniz aynı yerde birleşir; ayrı sistemler arasında gidip gelmeden karar verirsiniz.",
    modules: [
      { key: "pay", label: "Ödeme Sistemleri", color: "#2F7BFF" },
      { key: "telemetry", label: "Telemetri & Uzaktan Yönetim", color: "#8FC1FF" },
      { key: "stock", label: "Envanter & Stok Takibi", color: "#F1EFEA" },
    ],
    featuresTitle: "Tüm Otomatlarınız, Tek Panelde",
    featuresText: "Satış verileri, cihaz durumu, stok seviyeleri ve finansal raporlarınıza tek bir ekrandan ulaşın.",
    features: [
      { icon: "Zap", title: "Gerçek Zamanlı İzleme", text: "Otomatlarınızın anlık durumunu, satış verilerini ve stok seviyelerini canlı olarak takip edin." },
      { icon: "BellRing", title: "Stok Uyarıları", text: "Ürün stokları kritik seviyeye düştüğünde anında bildirim alın, kesintisiz satış yapın." },
      { icon: "ChartColumn", title: "Detaylı Raporlama", text: "Günlük, haftalık ve aylık bazda finansal ve operasyonel raporlarınıza tek tıkla ulaşın." },
      { icon: "Cable", title: "Kolay Entegrasyon", text: "Mevcut otomatlarınıza hızlı ve sorunsuz kurulum. Teknik ekibimiz tüm süreci yönetir." },
      { icon: "ShieldCheck", title: "Güvenli Ödeme Altyapısı", text: "PCI DSS ve EMV uyumlu, uçtan uca şifrelenmiş ödeme işlemleri." },
      { icon: "Headset", title: "7/24 Teknik Destek", text: "Uzman ekibimiz her an yanınızda. Cihaz arızalarında hızlı müdahale garantisi." },
    ],
    cta: { label: "Çözümleri İnceleyin", href: "#cozumler" },
  },

  applications: {
    id: "uygulama-alanlari",
    eyebrow: "Uygulama Alanları",
    title: "Doğru altyapı her şeyi değiştirir!",
    // Kaynak: eski sitenin SSS sayfası
    text: "Yiyecek-içecek otomatları, kahve makineleri, araç yıkama istasyonları ve diğer tüm self-servis cihazlarla uyumludur.",
    items: [
      { icon: "CupSoda", title: "Otomat Makineleri" },
      { icon: "CarFront", title: "Self-Servis Araç Yıkama" },
      { icon: "EvCharger", title: "Elektrikli Araç İçin Şarj İstasyonları" },
      { icon: "Coffee", title: "Kahve Makinesi Otomatları" },
      { icon: "GlassWater", title: "Otomatik Su Dolum Makineleri" },
      { icon: "HandCoins", title: "Bahşiş Alma Noktaları" },
    ],
    cta: { label: "Dönüşümü Başlatın", href: "#iletisim" },
  },

  /**
   * Müşteri yorumları. VARSAYILAN OLARAK GİZLİ — gerçekliği doğrulanmadı (bkz. docs/DECISIONS.md → K4).
   * Gerçek müşterilere aitse enabled: true yapın; mümkünse "company" alanını doldurun.
   */
  testimonials: {
    enabled: false,
    id: "referanslar",
    eyebrow: "Referanslar",
    title: "Müşteri memnuniyeti birincil hedefimizdir",
    items: [
      {
        name: "Caner Demir",
        role: "Operasyon Müdürü",
        company: "[DOLDURULACAK]",
        highlight: "Ödeme hataları neredeyse sıfıra indi",
        text: "MOBVEND altyapısına geçtiğimizden beri otomatlarımızdaki ödeme hataları neredeyse sıfıra indi. Müşterilerimizin temassız ve QR ile sorunsuz alışveriş yapabilmesi, günlük satış hacmimize doğrudan ve pozitif yansıdı.",
      },
      {
        name: "Elif Aydın",
        role: "Kurucu Ortak",
        company: "[DOLDURULACAK]",
        highlight: "Onlarca cihaz tek ekrandan, anlık takipte",
        text: "Sahadaki onlarca cihazı tek bir ekrandan anlık takip edebilmek büyük bir rahatlık. Hangi üründen ne kadar kaldığını ofisten çıkmadan görmek, hem zamanımızı hem de operasyon maliyetlerimizi ciddi oranda kurtardı.",
      },
      {
        name: "Burak Tekin",
        role: "Lojistik ve Depo Yöneticisi",
        company: "[DOLDURULACAK]",
        highlight: "Raporlama artık tamamen veriye dayalı",
        text: "Eski sistemimizde haftalık raporlama süreçleri tam bir zaman kaybıydı. MOBVEND’in akıllı stok yönetimi ve detaylı analizleri sayesinde artık tamamen veriye dayalı ve pürüzsüz bir süreç yürütüyoruz.",
      },
    ],
  },

  contact: {
    id: "bize-ulasin",
    eyebrow: "İletişim",
    title: "Otomatlarınızı birlikte dijitalleştirelim",
    text: "Ödeme, telemetri ve stok yönetimi ihtiyaçlarınızı konuşalım; işletmenize uygun çözümü birlikte belirleyelim.",
    primaryCta: { label: "Bize Ulaşın", href: "#iletisim" },
    whatsappLabel: "WhatsApp'tan Yazın",
    /** 3D "M" oluşunca altında beliren logo yazısı (K40): görsel ve piksel ölçüsü */
    wordmark: { src: "/images/mobvend-yazi.webp", width: 1450, height: 210 },
    labels: { phone: "Telefon", email: "E-posta", address: "Adres", directions: "Yol tarifi al" },
  },

  /** Arayüz etiketleri (düğme ve erişilebilirlik adları) */
  ui: {
    menu: "Menü",
    close: "Kapat",
    details: "Ayrıntılar",
    chapters: "Bölümler",
    pages: "Sayfalar",
    backToTop: "Başa dön",
    whatsapp: "WhatsApp",
    chaptersNav: "Ana sayfa bölümleri",
    mainNav: "Ana menü",
    homeLink: "MOBVEND ana sayfa",
  },

  /** Sayfa sonu (yolculuğun bitişi): bağlantı sütunları */
  footer: {
    columns: [
      { title: "MOBVEND", links: ["solutions", "wallet", "about", "faq", "blog"] },
      { title: "Kurumsal", links: ["contact", "privacy", "cookies"] },
    ],
    contactTitle: "Bize Ulaşın",
    blogLabel: "Blog",
    rights: "Tüm hakları saklıdır",
  },

  /** Sağ kenardaki bölüm gezgini, üstteki sayaç ve ekran okuyucu için kısa adlar (durak sırasıyla) */
  stopNames: {
    hero: "Giriş",
    payment: "Ödeme",
    wallet: "Personel Kart",
    integration: "Entegrasyon",
    telemetry: "Telemetri",
    stock: "Stok",
    reports: "Raporlama",
    platform: "Platform",
    applications: "Uygulama alanları",
    contact: "İletişim",
  } satisfies Record<StopKey, string>,

  loader: { label: "MOBVEND yükleniyor" },
} as const;

/* -------------------------------------------------------------------------- */
/*  4) 3D kamera noktaları                                                     */
/*     Her durak için kameranın konumu ve baktığı nokta. Sahnelerin konumları   */
/*     `world` altında; kamera değerleri bunlara göre ayarlanmıştır.            */
/* -------------------------------------------------------------------------- */

export const world = {
  /**
   * Kaydırma izi. Her durak `span` ekran yüksekliği kadar kaydırma alır (son durak `last`):
   * büyüttükçe yolculuk uzar ve yavaşlar. `hold` (0–0.5): aralığın başında ve sonunda kameranın
   * durakta "dinlendiği" pay; `creep`: dinlenirken bile süren yavaş ilerleme (kamera hiç tam durmaz).
   * `show`: metnin göründüğü pencere (durak indeksine uzaklık); `damp`: kameranın kaydırmayı
   * izleme hızı (büyüdükçe daha çevik, küçüldükçe daha "süzülen").
   * `cruise` (K25): kameranın komşu durağa giderkenki en yüksek hızı (durak/sn). Tekerleği savurarak
   * kaydırınca kamera sıçramaz, bu hızda "seyreder"; küçüldükçe geçiş uzar. Uzak atlamalarda (sağ kenardaki
   * işaretler) tavan mesafeyle büyür.
   * `settle` (K25): kaydırma iki durağın ARASINDA bırakılırsa geçiş kendiliğinden tamamlanır (kaydırma yönündeki
   * durağa). Yalnızca fare / dokunmatik yüzeyde çalışır (dokunmatik ekranda tarayıcının kendi ataleti vardır).
   * `idle`: kaç saniye hareketsizlikten sonra devreye girer; `pace`: tamamlarken sayfanın hızı
   * (ekran yüksekliği/sn). Kapatmak için enabled: false.
   */
  track: {
    span: 210,
    last: 120,
    hold: 0.27,
    creep: 0.1,
    show: 0.34,
    damp: 3.2,
    cruise: 0.9,
    settle: { enabled: true, idle: 0.14, pace: 0.85 },
  },
  /**
   * Mercek. Görüş açısı durakta dar (`fov`), duraklar arasında geniştir (`fovTravel`): geçişte hız
   * hissi verir. Dikey ekranda (telefon) `fovPortrait` / `fovPortraitTravel`.
   * `parallax`: farenin kamerayı kaydırdığı mesafe [yatay, dikey] metre; `sway`: boşta salınım.
   */
  lens: { fov: 38, fovTravel: 50, fovPortrait: 52, fovPortraitTravel: 62, parallax: [0.24, 0.15], sway: 0.035 },
  /**
   * Geçiş efektleri (K25). Yalnızca kamera iki durak arasında HAREKET EDERKEN görünür; durakta hepsi sıfırdır
   * (metin okunurken ekranda efekt yoktur). Her değer o efektin gücüdür: 1 = varsayılan, 0 = kapalı.
   * - blur    : hareket bulanıklığı — her piksel, kameranın o andaki hareketi yönünde bulanır; yakındaki nesne
   *             çok, uzaktaki az (film kamerasının deklanşörü). Yalnızca güçlü cihazlarda.
   * - streaks : toz zerreleri hızla birlikte ışık çizgisine uzar
   * - bank    : kamera dönüşlerde dönüş yönüne hafifçe yatar
   * - bars    : üstten ve alttan giren sinema şeritleri
   * - vignette: kenarların kararması
   * "Hareketi azalt" modunda hiçbiri çalışmaz.
   */
  transit: { blur: 1, streaks: 1, bank: 1, bars: 1, vignette: 1 },
  /**
   * Işıma (bloom) — yalnızca güçlü cihazlarda. `threshold` üstündeki parlaklıklar taşar:
   * veri hattı, LED'ler, ekranlar ve metal yansımaları. Kapatmak için enabled: false.
   */
  effects: { enabled: true, strength: 0.42, radius: 0.62, threshold: 0.78, threadBoost: 4.2 },
  /**
   * Arka plan canlılığı (K24). Her değer o katmanın gücüdür: 1 = varsayılan, 0 = kapalı (hiç çizilmez).
   * - glyphs : boşlukta süzülen 3B semboller (kart, temassız, karekod, kalkan, koli, somun, sinyal …)
   * - streaks: uzakta, yolculuk yönünde akan ışık izleri
   * - grid   : zemin ızgarasında çizgiler boyunca akan ışık darbeleri ve yayılan halka
   * - aurora : ufukta ağır ağır dalgalanan ışık perdesi (yalnızca güçlü cihazlarda)
   * "Hareketi azalt" modunda izler ve ızgara hareketi kapanır; semboller ve perde yerinde durur.
   */
  ambience: { glyphs: 1, streaks: 1, grid: 1, aurora: 1 },
  /**
   * Her durağın atmosferi: zemin/sis tonu, sisin başladığı ve bittiği uzaklık (metre), pozlama.
   * Kamera ilerledikçe komşu duraklar arasında yumuşak geçilir ("renk senaryosu").
   */
  looks: {
    hero: { tint: "#05070B", fog: [13, 44], exposure: 1.0 },
    payment: { tint: "#04060A", fog: [9, 34], exposure: 1.05 },
    wallet: { tint: "#060A14", fog: [12, 36], exposure: 1.06 },
    integration: { tint: "#070B12", fog: [14, 46], exposure: 1.0 },
    telemetry: { tint: "#050D1C", fog: [15, 31], exposure: 1.08 },
    stock: { tint: "#0A0908", fog: [11, 38], exposure: 1.0 },
    reports: { tint: "#06080C", fog: [12, 40], exposure: 1.0 },
    platform: { tint: "#070A18", fog: [12, 40], exposure: 1.08 },
    applications: { tint: "#080A0D", fog: [12, 40], exposure: 1.0 },
    contact: { tint: "#03050A", fog: [12, 42], exposure: 1.05 },
  } satisfies Record<StopKey, { tint: string; fog: readonly [number, number]; exposure: number }>,
  /**
   * İsteğe bağlı gerçek 3D modeller (.glb, Meshopt ile sıkıştırılmış, public/models/ altında).
   * Boş bırakılırsa prosedürel (kodla çizilen) model kullanılır. Örn: machine: "/models/otomat.glb"
   */
  models: {
    /** Giriş, ödeme, entegrasyon (K26) ve stok (K29) duraklarının otomatı */
    machine: "/models/otomat.opt.glb" as string,
    /**
     * Bu modelin ölçüleri (metre; taban y = 0, ön yüz +Z). Model değişirse birlikte güncelleyin.
     * `terminal`: PAVO cihazının arka yüzünün oturduğu nokta; otomatın iki boş çelik plakasının (kâğıt para / kart yuvası
     * yeri) üstüdür. `terminalScale: 1` gerçek ölçüdür (≈ 9,6 × 14,6 cm).
     */
    machineSpec: {
      size: [1.117, 1.83, 0.86],
      terminal: [0.4596, 1.468, 0.4327],
      terminalScale: 1,
      /** Kolonun içindeki kontrol kartı: merkezi ve [genişlik, yükseklik] (röntgen görünümü) */
      board: [0.456, 0.78, -0.1],
      boardSize: [0.15, 0.3],
      /** Yaylar: ön ucun ve etiket rayının derinliği (z), boy, yayın ekseninin raftan yüksekliği */
      coil: { front: 0.1938, length: 0.4748, coilY: 0.0397, railZ: 0.2061 },
      /**
       * Raflar, üstten alta: tabanının yüksekliği, yayların yeri (x), tur sayısı ve duruş açısı (derece).
       * `products`: stok durağında her şeritte duran ürün (K29). Adlar urunler.opt.glb içindekilerdir: kutu_1…5,
       * sise_1…4, cips_1…4, findik_1…3, bar_1…4, bisk_1…3, kutu_k1…2, karton_1…3, bardak_1…2.
       * Şişe yalnızca 3., 4. ve 5. raflara sığar; cips 1. ve 6. raflara sığmaz.
       */
      shelves: [
        {
          y: 1.6344,
          start: 245,
          x: [-0.4277, -0.3143, -0.2284, -0.1577, -0.0815, -0.0078, 0.0676, 0.1419, 0.2162, 0.2895],
          turns: [12, 10, 15, 18, 18, 15, 22, 18, 18, 18],
          products: ["kutu_k1", "kutu_k2", "findik_1", "bisk_1", "bisk_2", "findik_2", "bar_1", "bar_2", "bisk_3", "bar_3"],
        },
        {
          y: 1.4525,
          start: 240,
          x: [-0.4501, -0.3751, -0.3008, -0.2317, -0.1591, -0.0812, -0.0074, 0.0681, 0.1435, 0.2159, 0.2882],
          turns: [10, 10, 10, 10, 12, 15, 18, 15, 15, 15, 12],
          products: ["cips_1", "cips_2", "cips_3", "cips_4", "karton_2", "findik_1", "bar_4", "findik_3", "findik_2", "kutu_k1", "karton_1"],
        },
        {
          y: 1.24,
          start: 235,
          x: [-0.4503, -0.3751, -0.3008, -0.2315, -0.1589, -0.0808, -0.0069, 0.0687, 0.1442, 0.2167, 0.2891],
          turns: [10, 10, 10, 10, 10, 10, 12, 12, 15, 15, 12],
          products: ["cips_2", "cips_4", "cips_1", "bardak_1", "bardak_2", "bardak_1", "karton_1", "karton_2", "findik_1", "kutu_k2", "karton_3"],
        },
        {
          y: 1.0272,
          start: 215,
          x: [-0.4511, -0.3754, -0.2997, -0.2304, -0.1587, -0.0821, -0.0075, 0.0682, 0.1439, 0.2154, 0.2879],
          turns: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
          products: ["sise_1", "sise_1", "sise_2", "sise_2", "sise_3", "sise_3", "sise_4", "sise_4", "sise_1", "sise_2", "sise_3"],
        },
        {
          y: 0.8138,
          start: 150,
          x: [-0.4503, -0.3745, -0.3008, -0.2292, -0.1565, -0.0839, -0.0102, 0.0656, 0.1414, 0.213, 0.2867],
          turns: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
          products: ["kutu_1", "kutu_1", "kutu_2", "kutu_2", "kutu_3", "kutu_3", "kutu_4", "kutu_4", "kutu_5", "kutu_5", "kutu_1"],
        },
        {
          y: 0.6345,
          start: 148,
          x: [-0.4505, -0.3746, -0.3008, -0.2291, -0.1563, -0.0836, -0.0098, 0.0661, 0.142, 0.2137, 0.2875],
          turns: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
          products: ["kutu_5", "kutu_5", "kutu_1", "kutu_1", "kutu_2", "kutu_4", "kutu_4", "kutu_3", "kutu_3", "kutu_2", "kutu_2"],
        },
      ],
    },
    /** Otomatın üzerindeki ödeme cihazı: PAVO (K41). Boşsa kodla çizilen terminal gösterilir */
    terminal: "/models/pavo.opt.glb" as string,
    /** Ödeme durağında cihaza okutulan kredi kartı (K41). Boşsa düz bir kart gösterilir */
    card: "/models/kredi-karti.opt.glb" as string,
    /** Stok durağında otomatın raflarını dolduran ürünler ve dönen yaylar (K29). Boşsa kodla çizilen otomat gösterilir */
    products: "/models/urunler.opt.glb" as string,
    /** Telemetri durağının çekirdeği, lokasyonları ve cihazları (K30). Boşsa kodla çizilen ağ şeması gösterilir */
    fleet: "/models/filo.opt.glb" as string,
    /** Raporlama durağının çubukları, disk sütunları ve halka göstergesi (K31). Boşsa kodla çizilen tek sıralı grafik gösterilir */
    charts: "/models/rapor.opt.glb" as string,
    /** Son duraktaki (İletişim) "M": otomat spiralinden logonun M'sine dönüşen boru (K39). Boşsa aşağıdaki dört kapsüllü M gösterilir */
    spiral: "/models/mobvend-m-v5.opt.glb" as string,
    /** Dört kapsüllü "M" (K27): `spiral` boşsa ya da yüklenemezse kullanılır. Bu da boşsa kodla çizilen M gösterilir */
    mark: "/models/mobvend-m.opt.glb" as string,
    /** Uygulama alanları durağının döner tablası ve 6 cihazı (K28). Boşsa kodla çizilen sade maketler gösterilir */
    applications: "/models/uygulama-alanlari.opt.glb" as string,
    /** Personel Kart durağının üç mekânı, katmanlı kartı ve bakiye halkası (K32). Boşsa kodla çizilen sade kart gösterilir */
    wallet: "/models/personel-kart.opt.glb" as string,
  },
  /** Sahnelerin dünyadaki merkezleri (3D bileşenler buradan okur) */
  anchors: {
    machine: [0, 0, 0],
    terminal: [0.4596, 1.468, 0.457],
    /** Personel Kart sahnesi: giriş ile entegrasyon arasında, yolun solunda (K32) */
    wallet: [-12.5, 0, 0],
    brandsRow: [-1.2, 0, -5],
    fleet: [0, 9, -16],
    stock: [7, 0, -26],
    /** Raporlama grafiği: y, kaidenin yüksekliğidir (kaidenin üstü = grafiğin sıfır düzlemi) */
    chart: [-3, 0.22, -36],
    core: [0, 3, -46],
    turntable: [6, 0, -56],
    logo: [0, 3.2, -68],
  },
  /**
   * Sahnelerin yönü: Y ekseni çevresinde dönüş (radyan; 0 = +Z yönüne bakar).
   * Raporlama grafiği kameraya tam karşıdan değil, dörtte üç açıyla durur: ön, yan ve üst yüzleri birlikte görünür.
   * Veri hattı ("iplik") grafiğin üstünden bu yöne göre geçer; değişirse kameralarla birlikte ayarlayın.
   */
  facing: {
    chart: 0.93,
  },
  cameras: {
    hero: {
      position: [2.08, 1.3, 3.87],
      target: [-0.8, 1.04, 0.75],
      mobilePosition: [0.51, 1.69, 6.29],
      mobileTarget: [0, -0.48, 0],
    },
    payment: {
      // Yakın çekim (K41): PAVO ve kart gerçek ölçüsündedir; kamera cihaza ~75 cm (dikeyde ~60 cm) yaklaşır
      position: [0.805, 1.547, 1.122],
      target: [0.309, 1.357, 0.577],
      mobilePosition: [0.624, 1.543, 1.044],
      mobileTarget: [0.469, 1.326, 0.493],
    },
    wallet: {
      position: [-5.0, 3.3, 6.5],
      target: [-13.54, 0.13, 2.38],
      mobilePosition: [-3.3, 4.3, 7.97],
      mobileTarget: [-10.13, 0.02, 2.05],
    },
    integration: {
      position: [-7.6, 3.4, 6.4],
      target: [-2.4, 0.8, -2.0],
      mobilePosition: [-1.0, 4.8, 10.2],
      mobileTarget: [-1.1, 0.2, -3],
    },
    telemetry: {
      position: [2.6, 13.0, -4.6],
      target: [-1.2, 7.6, -15.6],
      mobilePosition: [0, 13.6, -1.0],
      mobileTarget: [0, 5.2, -16],
    },
    stock: {
      position: [2.98, 3.06, -19.89],
      target: [5.80, 1.75, -26.82],
      mobilePosition: [5.32, 2.1, -16.2],
      mobileTarget: [7, 0.95, -26],
    },
    reports: {
      // Yukarıdan ~25° ile bakar: sütunların üst yüzü ve cam kaidedeki yansıma görünür.
      // Bakış ekseni kaidenin sol ön köşesinden geçer → grafik her en-boy oranında ekranın SAĞ yarısında kalır
      // (sol yarı metnindir; 1280×720 dahil ölçülerek ayarlandı).
      position: [2.55, 5.5, -26.1],
      target: [-5.72, -1.07, -34.79],
      mobilePosition: [6.2, 8.6, -21.6],
      mobileTarget: [-2.7, -3.6, -35.6],
    },
    platform: {
      position: [-4.6, 4.0, -39.4],
      target: [-1.5, 2.6, -47.0],
      mobilePosition: [0, 3.8, -36.5],
      mobileTarget: [0, 3.0, -46],
    },
    applications: {
      position: [1.6, 2.8, -48.2],
      target: [4.3, -0.45, -57.1],
      mobilePosition: [6, 3.6, -45],
      mobileTarget: [6, -0.2, -56],
    },
    contact: {
      position: [0, 4.5, -59.2],
      target: [-0.3, 1.66, -68],
      mobilePosition: [0, 4.7, -56.8],
      mobileTarget: [0, 1.1, -68],
    },
  } satisfies Record<StopKey, StopCamera>,
} as const;

/* -------------------------------------------------------------------------- */
/*  5) Paneller (eski alt sayfalar) — ana sayfada açılır                        */
/* -------------------------------------------------------------------------- */

export const faqPage = {
  title: "Sıkça Sorulan Sorular",
  countSuffix: "soru",
  introTitle: "Merak ettikleriniz, tek yerde",
  introText:
    "MOBVEND ödeme terminalleri, telemetri platformu, kurulum ve teknik destek hakkında en çok sorulan soruları cevapladık.",
  askTitle: "Sorunuzun cevabını bulamadınız mı?",
  askText: "Ekibimize doğrudan ulaşın, size yardımcı olalım.",
  askCta: { label: "Sorunuzu İletin", href: "#iletisim" },
  whatsappLabel: "WhatsApp'tan yazın",
} as const;

export const contactPage = {
  title: "İletişim",
  introTitle: "Bizimle iletişime geçin",
  introText: "Sorularınız, projeleriniz, teknik destek veya iş birliği talepleriniz için bize ulaşabilirsiniz.",
  cards: {
    address: { title: "Adres", cta: "Haritada Gör" },
    phone: { title: "İletişim Telefonu", cta: "Bize Ulaşın" },
    email: { title: "E-Posta", cta: "Mail Gönderin" },
  },
  visitTitle: "Bizi ziyaret edin",
  directions: "Yol tarifi al",
  openInMaps: "Google Haritalar'da aç",
  formIntroTitle: "Detaylı Bilgi ve Talepleriniz İçin",
  formIntroText:
    "Sistemlerimiz hakkında merak ettikleriniz, teknik destek veya iş birliği talepleriniz için bize doğrudan yazabilirsiniz.",
  formTitle: "İletişim Formu",
  faqLinkTitle: "Sıkça sorulan sorulara göz atın",
  faqLinkText: "Kurulum süresi, sertifikalar, ödeme yöntemleri ve teknik destek hakkında hızlı cevaplar.",
} as const;

export const solutionsPage = {
  metaTitle: "Çözümler — Akıllı Ödeme Terminali",
  metaDescription:
    "MOBVEND akıllı ödeme terminali: manyetik, çipli, temassız (NFC) ve QR ödeme; PCI 6.x güvenlik, IP65/IK08 dayanıklılık, OTA güncelleme ve telemetri entegrasyonu.",
  title: "Çözümler",
  introTitle: "MOBVEND Akıllı Ödeme Terminali",
  introText:
    "Otomat ve saha satış operasyonlarınız için tasarlanmış; telemetri destekli, güvenli, hızlı ve yeni nesil ödeme çözümü.",
  cardTypes: [
    { img: "/images/manyetik.webp", title: "Manyetik Kartlar" },
    { img: "/images/cipli.webp", title: "Çipli (IC) Kartlar" },
    { img: "/images/temassiz.webp", title: "Temassız / NFC" },
    { img: "/images/qr.webp", title: "QR Kod (1D & 2D)" },
  ],
  cardTypesNote:
    "Geniş ödeme seçenekleriyle müşterilerinize hız kazandırın, bulut tabanlı yazılımımızla tüm satış verilerinizi dijital ortamda anlık olarak yönetin.",
  bandTitle: "Standart Otomatlarınızı Akıllı Satış Noktalarına Dönüştürüyoruz.",
  bandText:
    "Sadece bir kart okuyucu takmıyoruz; ödemeyi alan, stoğu sayan, depoyu yöneten ve size anlık rapor sunan tam donanımlı bir ekosistem kuruyoruz.",
  terminalFeatures: [
    { icon: "Box", title: "Kompakt & Dayanıklı", text: "IP65 ve IK08 sertifikalarıyla suya, toza ve darbelere karşı tam koruma sağlayan 53x53 mm'lik minimal tasarım." },
    { icon: "Nfc", title: "Temassız Ödeme", text: "QR, mobil cüzdan ve çipli/manyetik tüm kartlarla saniyeler içinde kesintisiz alışveriş deneyimi sunar." },
    { icon: "ShieldCheck", title: "PCI 6.x Güvenlik", text: "Uluslararası en yüksek ödeme güvenliği standartlarıyla donatılmış altyapısı sayesinde tüm işlemleriniz daima güvende." },
    { icon: "RefreshCw", title: "Uzaktan Güncelleme", text: "OTA (Uzaktan) destek altyapısı sayesinde sahadaki tüm cihazlarınızı yanlarına gitmeden, tek tıkla güncel tutun." },
  ],
  futureTitle: "Satış Noktalarınızı Akıllı, Güvenli ve Kesintisiz Bir Geleceğe Taşıyın.",
  futureText:
    "MOBVEND akıllı ödeme terminalleri, otomatlarınıza saniyeler içinde entegre olarak müşteri deneyimini mükemmelleştirir. Satış ve stok verilerini anlık olarak bulut sisteme aktarırken, gelişmiş raporlama özellikleriyle sahadaki operasyonunuzun tüm kontrolünü size bırakır.",
  futureCta: { label: "Dönüşümü Başlatın", href: "#iletisim" },
  specsTitle: "Teknik Özellikler",
  specs: [
    ["İşletim Sistemi", "Android tabanlı, özel güvenlik katmanlı sistem"],
    ["Bağlantılar", "Ethernet, USB, UART, RS232"],
    ["Sertifikalar", "PCI 6.x, EMV L1/L2, PayPass, PayWave, QuickPass, JCB, Discover, Amex"],
    ["Dayanıklılık", "IP65, IK08, ATEX, CE, RoHS"],
    ["Güç Tüketimi", "Düşük enerji profili, 12V destekli"],
    ["Kullanım Alanları", "Otomatlar, kiosk sistemleri, POS terminalleri, saha satış cihazları"],
  ],
  integrationsTitle: "Gelişmiş Sistem Entegrasyonu",
  integrations: [
    "Ethernet, RS232 ve USB arayüzleriyle çoklu donanım desteği",
    "MOBVEND Telemetri Platformu üzerinden anlık cihaz ve log takibi",
    "12V destekli düşük enerji profiliyle kesintisiz çalışma garantisi",
  ],
} as const;

/** Personel Kart paneli (K32). Her özellik MOBVEND panelinin Cüzdan modülünde doğrulandı; yeni özellik eklerken kaynağını kontrol edin. */
export const walletPage = {
  title: "Personel Kart",
  lead: "Spor salonu, fabrika, şirket… Kişilere özel, içine bakiye yüklenen temassız kartlar. Otomatta okutulur, tutar bakiyeden düşer; yüklemeden harcamaya her şeyi panelden siz yönetirsiniz.",
  heroImage: { src: "/images/personel-kart/kart-bakiye.webp", alt: "Bakiye halkasının içinde duran MOBVEND Personel Kart (3D görsel)", w: 1280, h: 896 },
  stepsTitle: "Dört adımda çalışır",
  stepsText: "Kartı tanımlamak ve bakiye yüklemek panelden yapılır. Kart sahibinin yapacağı tek şey, kartı terminale okutmaktır.",
  steps: [
    { icon: "IdCard", title: "Tanımla", text: "Kart numarasını kişiyle eşleştirin: ad, telefon, e-posta ve isterseniz sicil numarası." },
    { icon: "Wallet", title: "Yükle", text: "Bakiyeyi tek tek, birim birim ya da aylık talimatla yükleyin." },
    { icon: "Nfc", title: "Okut", text: "Kart terminale okutulur. Bakiye yeterliyse tutar düşer ve ürün verilir; yetersizse ödeme reddedilir." },
    { icon: "ReceiptText", title: "Takip et", text: "Yükleme, harcama ve iade; hangi cihazda, hangi üründe olduğuyla hareketlere işlenir." },
  ],
  venuesTitle: "Nerede kullanılır?",
  venuesText: "Kart fikri aynı, kullanım biçimi sizin düzeninize göre değişir.",
  venues: [
    { img: "/images/personel-kart/spor-salonu.webp", alt: "Spor salonunda koşu bandı, ağırlıklar ve otomat (3D görsel)", title: "Spor salonu", text: "Üyeye ya da çalışana kart tanımlayın. Su ve atıştırmalık, yanında nakit ya da telefon olmadan karttaki bakiyeden alınır." },
    { img: "/images/personel-kart/fabrika.webp", alt: "Fabrikada üretim bandı, robot kol ve otomat (3D görsel)", title: "Fabrika", text: "Kartları birimlere ayırın, aylık yükleme talimatı verin. Seçilen gün ve saatte birimdeki aktif kartlara bakiye yüklenir." },
    { img: "/images/personel-kart/sirket.webp", alt: "Ofiste çalışma masası ve kahve makinesi (3D görsel)", title: "Şirket", text: "Departman bazında yükleyin, harcamayı departman ve kişi bazında görün. Raporu Excel'de açılan dosya olarak indirin." },
  ],
  anatomyTitle: "Kartın içinde ne var?",
  anatomyText: "Temassız bir kart: ince gövdenin içinde bir anten sargısı ve bir yonga bulunur. Terminale yaklaştırıldığında okunur; takmak ya da kaydırmak gerekmez.",
  anatomyImage: { src: "/images/personel-kart/kart-katmanlari.webp", alt: "Kartın üç katmanı: ön yüz, anten ve yonga, arka yüz (3D görsel)", w: 1280, h: 896 },
  anatomy: [
    ["Ön yüz", "Kişiye özel kart; tasarım bu sayfada temsilîdir"],
    ["Anten ve yonga", "Temassız okuma için gömülü katman"],
    ["Kart numarası", "Paneldeki cüzdanla eşleşir"],
  ],
  manageTitle: "Yönetim panelden, kontrol sizde",
  manageText: "Kartlarla tek tek uğraşmadan, hepsini aynı ekrandan yönetin.",
  manage: [
    { icon: "CalendarClock", title: "Aylık yükleme talimatı", text: "Gün, saat ve tutarı bir kez belirleyin. Bakiyenin üstüne ekletin ya da her ay aynı tutara eşitletin. Birime ve kişiye özel tutar tanımlanabilir." },
    { icon: "Layers", title: "Birim birim yükleme", text: "Bir birimdeki tüm kartlara aynı anda yükleyin ya da hepsini aynı tutara tamamlayın. Onaylamadan önce önizlemede görürsünüz." },
    { icon: "FileSpreadsheet", title: "Excel ile toplu kart açma", text: "Personel listenizi yükleyin; satırları önizleyin, kartlar topluca açılsın." },
    { icon: "ReceiptText", title: "Hareket dökümü", text: "Her yükleme, harcama ve iade kayıt altında. Harcamanın hangi cihazda ve hangi üründe yapıldığı görünür." },
    { icon: "ChartColumn", title: "Birim raporu", text: "Birim ve kişi bazında yüklenen ve harcanan tutarlar; Excel'de açılan dosya olarak indirilir." },
    { icon: "ShieldCheck", title: "Kaybolan ya da ayrılanın kartı", text: "Kartı pasife alın, o andan sonra ödeme yapamaz. Silinen kartın nedeni, son bakiyesi ve geçmişi raporda kalır." },
  ],
  note: "Personel Kart ile ödeme, cihaz bazında açılan bir ayardır. Kullanım için uygun terminal yazılımı gerekir; cihazlarınızın durumunu bize sorabilirsiniz.",
  ctaTitle: "Kartları kendi düzeninize göre kurgulayalım",
  ctaText: "Kaç kişi, kaç birim, hangi lokasyonlar? Anlatın, uygun kurguyu birlikte çıkaralım.",
  cta: { label: "Bize Ulaşın", href: "#iletisim" },
} as const;

export const aboutPage = {
  metaTitle: "Hakkımızda",
  metaDescription:
    "MOBVEND; otomat teknolojileri, ödeme sistemleri ve uzaktan yönetim çözümleri geliştiren yerli bir teknoloji şirketidir. Vizyonumuz ve misyonumuz.",
  title: "Hakkımızda",
  introTitle: "Otomat Teknolojilerinde Yenilikçi Çözümler",
  // **kalın** yazmak için iki yıldız kullanın
  introParagraphs: [
    "**MOBVEND**, otomat teknolojileri, ödeme sistemleri ve uzaktan yönetim çözümleri alanında yenilikçi ürünler geliştiren bir teknoloji şirketidir.",
    "Yerli mühendislik gücümüzle, otomat ve saha ekipmanlarının dijital dönüşümünü hızlandırıyor; **telemetri**, **raporlama** ve **depo yönetimi** süreçlerini akıllı hale getiriyoruz.",
    "**MOBVEND platformu**, satış ve stok takibini gerçek zamanlı olarak izleme, arıza tespiti, performans analizi ve merkezi yönetim imkânı sunar. Bu sayede işletmeler, sahadaki tüm otomatlarını tek bir ekrandan kontrol eder, **verimliliği artırır**, **operasyon maliyetlerini azaltır** ve **gelir akışını optimize eder.**",
  ],
  images: [
    { src: "/images/about-1.webp", alt: "Dış mekan otomatında MOBVEND terminali ile mobil ödeme" },
    { src: "/images/about-2.webp", alt: "Otomat tuş takımı kullanımı" },
    { src: "/images/about-3.webp", alt: "Otomattan ürün alan kullanıcı" },
  ],
  visionTitle: "Vizyonumuz",
  vision:
    "Otomat, telemetri ve ödeme sistemlerinde entegre yönetim çözümleri sunan lider teknoloji markası olmak; işletmelerin veriye dayalı, akıllı ve sürdürülebilir operasyonlar yürütmesini sağlamak.",
  missionTitle: "Misyonumuz",
  mission: [
    "Akıllı otomat yönetiminde uçtan uca çözümler geliştirerek işletmelerin telemetri, raporlama ve depo yönetimi süreçlerini dijitalleştirmek",
    "Güvenli ödeme sistemleriyle müşteri deneyimini en üst düzeye çıkarmak",
    "Her ölçekteki işletme için modüler ve ölçeklenebilir teknolojiler sunmak",
    "Veri analitiğiyle işletme performansını ölçülebilir ve yönetilebilir hale getirmek",
    "Yerli mühendislik gücüyle yenilikçi, güvenilir ve çevreye duyarlı sistemler üretmek",
  ],
} as const;

/* -------------------------------------------------------------------------- */
/*  6) Sıkça Sorulan Sorular (SSS sayfası)                                     */
/* -------------------------------------------------------------------------- */

export type FaqItem = { q: string; a: string };

// Cevap "MOBVEND" ile başlıyorsa bu kelime kalın gösterilir
export const faq: FaqItem[] = [
  {
    q: "MOBVEND cihazları güvenli mi, hangi sertifikalara sahip?",
    a: "MOBVEND terminalleri PCI PTS 6.x ve EMV L1/L2 sertifikalarına sahiptir. PayPass, PayWave, QuickPass, JCB, Discover ve Amex dahil tüm uluslararası ödeme standartlarını destekler. Tüm ödeme verileri uçtan uca şifrelenir. IP65 su/toz dayanıklılık ve IK08 darbe dayanıklılık sınıflarına sahip olduğundan iç veya dış mekan kullanımında uzun ömürlü performans sunar.",
  },
  {
    q: "MOBVEND hangi sistemlerle uyumludur ve mevcut sistemime entegre olabilir mi?",
    a: "MOBVEND, otomatlar, kiosk sistemleri, POS terminalleri ve saha satış cihazlarıyla tam uyumludur. Ethernet, USB, RS232 gibi bağlantı seçenekleri sayesinde farklı donanımlara kolayca entegre olur. API desteğiyle mevcut ERP, muhasebe ve envanter yönetim sistemlerinize bağlanabilir. Özel entegrasyon ihtiyaçları için teknik ekibimiz destek sağlar.",
  },
  {
    q: "Uzaktan yönetim nasıl çalışır, panelden neler yapılabilir?",
    a: "MOBVEND platformu üzerinden sahadaki tüm cihazlarınızı uzaktan izleyebilir, hata tespiti yapabilir ve yazılım güncellemelerini OTA (Over-The-Air) yöntemiyle uygulayabilirsiniz. Panel üzerinden anlık satış verileri, cihaz durumu, stok seviyeleri, arıza bildirimleri, finansal raporlar ve lokasyon bazlı performans analizlerini görüntüleyebilirsiniz.",
  },
  {
    q: "MOBVEND hangi alanlarda ve cihaz türlerinde kullanılabilir?",
    a: "MOBVEND, otomat teknolojileri, ödeme sistemleri ve uzaktan yönetim çözümleri alanında entegre teknolojiler sunar. Yiyecek-içecek otomatları, kahve makineleri, araç yıkama istasyonları, turnike sistemleri, masaj koltukları ve diğer tüm self-servis cihazlarla uyumludur. Telemetri, raporlama, stok ve depo yönetimi gibi süreçleri dijitalleştirerek işletmelerin operasyonlarını akıllı hale getirir.",
  },
  {
    q: "MOBVEND hangi ödeme yöntemlerini destekler?",
    a: "MOBVEND ödeme terminalleri; QR kod, temassız (NFC), manyetik kart, çipli kart, İstanbulkart ve TROY dahil tüm modern ödeme yöntemlerini destekler. Nakit ve dijital cüzdan entegrasyonları da mevcuttur.",
  },
  {
    q: "Kurulum süreci ne kadar sürer?",
    a: "Standart bir kurulum 1-2 iş günü içinde tamamlanır. Teknik ekibimiz cihaz montajı, yazılım entegrasyonu ve eğitim dahil tüm süreci yönetir.",
  },
  {
    q: "Teknik destek nasıl çalışır?",
    a: "MOBVEND 7/24 teknik destek sunar. Telefon, e-posta ve uzaktan erişim üzerinden sorunlarınıza hızlı çözüm sağlanır. Acil durumlarda saha müdahale ekibi devreye girer.",
  },
  {
    q: "MOBVEND Telemetri Platformu ne işe yarar?",
    a: "Telemetri Platformu, sahadaki tüm cihazlardan gelen verileri anlık olarak toplar, analiz eder ve merkezi bir panelde görüntüler. Bu sayede işletmeler satış, stok ve cihaz durumlarını gerçek zamanlı izleyebilir.",
  },
  {
    q: "MOBVEND çözümleri hangi işletmeler için uygundur?",
    a: "Küçük ölçekli işletmelerden büyük otomat ağlarına kadar her ölçekteki firma için uygundur. Modüler yapısı sayesinde işletmeler ihtiyaçlarına göre sistemi genişletebilir veya özelleştirebilir.",
  },
  {
    q: "Personel Kart nedir, nasıl kullanılır?",
    a: "Personel Kart, kişiye özel tanımlanan ve içine bakiye yüklenen temassız karttır. Spor salonu, fabrika ve şirket gibi yerlerde kullanılır. Kart otomattaki terminale okutulur, tutar karttaki bakiyeden düşer; bakiye yetersizse ödeme reddedilir. Kart tanımlama, tekli, toplu ya da aylık otomatik bakiye yükleme ve hareket takibi yönetim panelinden yapılır.",
  },
];
