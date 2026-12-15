/**
 * ============================================================================
 *  MOBVEND — TEK DÜZENLEME DOSYASI
 * ============================================================================
 *  Sitedeki metinler, iletişim bilgileri, renkler ve 3D kamera noktaları bu dosyadadır.
 *  Kod bilmeden düzenlemek için:
 *    • Tırnak içindeki metinleri değiştirin ("..." işaretlerini silmeyin).
 *    • Renkleri #RRGGBB biçiminde yazın.
 *    • Değişiklikten sonra `npm run dev` ile kontrol edin, yayın için `npm run build`.
 *  Uzun hukuki metinler (Gizlilik/Çerez) kendi sayfa dosyalarında, blog yazıları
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

/** Üst menü (sıra burada belirlenir) */
export const nav = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Çözümler", href: "/cozumler/" },
  { label: "Hakkımızda", href: "/hakkimizda/" },
  { label: "SSS", href: "/sss/" },
  { label: "Blog", href: "/blog/" },
  { label: "İletişim", href: "/iletisim/" },
] as const;

/* -------------------------------------------------------------------------- */
/*  2) Renkler — hem sayfalar hem 3D dünya buradan okur                         */
/* -------------------------------------------------------------------------- */

/**
 * "Stüdyo" paleti (bkz. docs/DECISIONS.md → K21): aydınlık zemin, mürekkep laciverti yazı ve
 * TEK vurgu rengi (logonun koyu mavisinden türetildi). Logo gradyanı (#00E4FC → #00B3FF → #006BEF)
 * yalnızca logonun kendisinde yaşar (src/lib/brand-mark.ts); arayüzde gradyan yazı/parlama yoktur.
 * Kontrastlar (WCAG AA): body/paper 7,1:1 · muted/paper 4,9:1 · primary/paper 5,4:1 · primary/beyaz 5,9:1.
 */
export const theme = {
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
   * 3D sahnenin malzeme renkleri (yalnızca three bileşenleri okur). Arayüz renkleri yukarıdadır.
   * Ana otomat mat grafit; üçüncü taraf otomatlar ve uygulama alanı maketleri "kil" (açık, tek ton):
   * sahnede renk taşıyan tek şey MOBVEND terminali ve veri hatlarıdır.
   */
  scene: {
    graphite: "#1B2230",
    graphiteInset: "#283144",
    clay: "#D9DEE6",
    clayShade: "#C2CAD5",
    steel: "#A9B3C1",
    chrome: "#E8EDF3",
    /** Otomat içi aydınlık arka duvar (üst → alt) */
    interior: ["#FFFFFF", "#DEE4EC"],
    /** Raftaki ürünlerin renk seti (marka/ürün taklidi yok; yalnızca renk) */
    products: ["#0A5BE0", "#7FB2FF", "#F4F5F7", "#15233D", "#E8A33D", "#D9644A", "#3F9E7C"],
    /** Kil otomatlardaki ürünler (tek ton) */
    productsClay: ["#F3F5F8", "#D9DEE6", "#B9C2CE"],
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
    primaryCta: { label: "Hemen Başlayın", href: "/iletisim/" },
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
    link: { label: "Çözümleri inceleyin", href: "/cozumler/" },
  },

  platform: {
    id: "platform",
    eyebrow: "MOBVEND Platformu",
    title: "Üç modül, tek platform.",
    text: "Ödeme, telemetri ve stok verileriniz aynı yerde birleşir; ayrı sistemler arasında gidip gelmeden karar verirsiniz.",
    modules: [
      { key: "pay", label: "Ödeme Sistemleri", color: "#0A5BE0" },
      { key: "telemetry", label: "Telemetri & Uzaktan Yönetim", color: "#7FB2FF" },
      { key: "stock", label: "Envanter & Stok Takibi", color: "#0B1426" },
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
    cta: { label: "Çözümleri İnceleyin", href: "/cozumler/" },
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
    cta: { label: "Dönüşümü Başlatın", href: "/iletisim/" },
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
    primaryCta: { label: "Bize Ulaşın", href: "/iletisim/" },
    whatsappLabel: "WhatsApp'tan Yazın",
    labels: { phone: "Telefon", email: "E-posta", address: "Adres", directions: "Yol tarifi al" },
  },

  /**
   * Metnin ekrandaki yeri (masaüstü, yan yana yerleşim): "left" | "right" | "center".
   * 3D sahne metnin karşı tarafında görünecek şekilde kameralar ayarlanmıştır;
   * değiştirirseniz world.cameras içindeki "target" değerini de kaydırmanız gerekebilir.
   */
  layout: {
    hero: "left",
    payment: "left",
    integration: "right",
    telemetry: "left",
    stock: "left",
    reports: "right",
    platform: "left",
    applications: "left",
    contact: "center",
  } satisfies Record<StopKey, "left" | "right" | "center">,

  /** Sağ kenardaki durak gezgini ve ekran okuyucu için kısa adlar (durak sırasıyla) */
  stopNames: {
    hero: "Giriş",
    payment: "Ödeme",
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
   * İsteğe bağlı gerçek 3D modeller (.glb, Meshopt ile sıkıştırılmış, public/models/ altında).
   * Boş bırakılırsa prosedürel (kodla çizilen) model kullanılır. Örn: machine: "/models/otomat.glb"
   */
  models: {
    machine: "",
  },
  /** Sahnelerin dünyadaki merkezleri (3D bileşenler buradan okur) */
  anchors: {
    machine: [0, 0, 0],
    terminal: [0.455, 1.32, 0.47],
    brandsRow: [-1.2, 0, -5],
    fleet: [0, 9, -16],
    stock: [7, 0, -26],
    chart: [-3, 0.4, -36],
    core: [0, 3, -46],
    turntable: [6, 0, -56],
    logo: [0, 3.2, -68],
  },
  cameras: {
    hero: {
      position: [2.45, 1.55, 4.55],
      target: [-0.94, 1.24, 0.88],
      mobilePosition: [0.6, 2.0, 7.4],
      mobileTarget: [0, -0.55, 0],
    },
    payment: {
      position: [1.9, 1.5, 2.6],
      target: [-0.42, 1.3, 0.7],
      mobilePosition: [0.67, 1.5, 2.6],
      mobileTarget: [0.42, 1.05, 0.4],
    },
    integration: {
      position: [2.3, 4.3, 7.8],
      target: [2.3, 1.0, -3],
      mobilePosition: [-1.0, 4.8, 10.2],
      mobileTarget: [-1.1, 0.2, -3],
    },
    telemetry: {
      position: [3.4, 11.2, -5.0],
      target: [-2.4, 9.1, -14.4],
      mobilePosition: [0, 10.4, -2.5],
      mobileTarget: [0, 9.0, -16],
    },
    stock: {
      position: [2.98, 3.06, -19.89],
      target: [5.80, 1.75, -26.82],
      mobilePosition: [4.84, 2.2, -13.4],
      mobileTarget: [7, 1.7, -26],
    },
    reports: {
      position: [3.6, 3.4, -27.8],
      target: [-0.5, 1.5, -37.5],
      mobilePosition: [-2.6, 4.2, -22.4],
      mobileTarget: [-3, 1.5, -36],
    },
    platform: {
      position: [-4.6, 4.0, -39.4],
      target: [-2.2, 3.0, -47.0],
      mobilePosition: [0, 3.8, -36.5],
      mobileTarget: [0, 3.0, -46],
    },
    applications: {
      position: [1.6, 2.6, -48.4],
      target: [3.7, 0.7, -57.1],
      mobilePosition: [6, 3.6, -45],
      mobileTarget: [6, 0.6, -56],
    },
    contact: {
      position: [0, 3.0, -59],
      target: [0, 1.55, -68],
      mobilePosition: [0, 3.6, -57.5],
      mobileTarget: [0, 3.0, -68],
    },
  } satisfies Record<StopKey, StopCamera>,
} as const;

/* -------------------------------------------------------------------------- */
/*  5) Alt sayfalar                                                            */
/* -------------------------------------------------------------------------- */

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
  futureCta: { label: "Dönüşümü Başlatın", href: "/iletisim/" },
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
];
