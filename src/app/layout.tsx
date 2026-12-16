import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { BASE_PATH } from "@/lib/base-path";
import { site, theme } from "@/content/site.config";
import "./globals.css";

// Fontlar: IBM Plex (SIL Open Font License), build sırasında indirilip siteyle birlikte sunulur.
// Sans değişken fonttur (tek dosyada 100–700 ağırlık); Mono yalnızca teknik değerlerde kullanılır.
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // GitHub Pages özel HTTP başlığı gönderemez; bu politika <meta name="referrer"> olarak verilir
  referrer: "strict-origin-when-cross-origin",
  title: {
    default: site.title,
    template: "%s - MOBVEND",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: site.name,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: theme.colors.paper,
  colorScheme: "light",
};

/** site.config.ts renkleri → CSS değişkenleri (globals.css'teki @theme inline bunları kullanır) */
type Palette = Record<keyof typeof theme.colors, string>;
const toVars = (c: Palette) => ({
  "--c-paper": c.paper,
  "--c-surface": c.surface,
  "--c-sunken": c.sunken,
  "--c-ink": c.ink,
  "--c-ink2": c.ink2,
  "--c-body": c.body,
  "--c-muted": c.muted,
  "--c-primary": c.primary,
  "--c-primary-dark": c.primaryDark,
  "--c-primary-soft": c.primarySoft,
  "--c-primary-on-dark": c.primaryOnDark,
  "--c-alert": c.alert,
  "--c-success": c.success,
  "--c-warn": c.warn,
  "--c-mist": c.mist,
});
/** Varsayılan (blog, 404): "Stüdyo" paleti, <html style> olarak yazılır */
const cssVars = toVars(theme.colors) as React.CSSProperties;
/**
 * Ana sayfa: "Sinema" paleti aynı değişkenlerin üzerine yazılır (K22). Sayfada `.cine` kökü varken
 * geçerlidir; satır içi stilin önüne geçebilmesi için !important gerekir.
 */
const cineCss = `html:has(.cine){${Object.entries(toVars(theme.cine))
  .map(([k, v]) => `${k}:${v} !important`)
  .join(";")}}`;

/**
 * Ana sayfa ilk boyamadan önce "sahne" mı "akış" mı olacağını bilmelidir (WebGL var mı?):
 * metinler sahne düzeninde sabit durur, akış düzeninde alt alta akar (globals.css → html[data-stage]).
 * Yalnızca ana sayfada çalışır; sonuç `window.__mvWebgl` olarak saklanır (ikinci kez ölçülmez).
 * JS kapalıysa öznitelik hiç yazılmaz: sayfa akış düzeninde, paneller sayfanın sonunda okunur.
 * Yedek: sahne 9 sn içinde "hazır" olmazsa metin yine de görünür (globals.css → .cine-loader ile aynı süre).
 */
const stageBoot = `(function(){var p=location.pathname.replace(/\\/+$/,"");if(p!==${JSON.stringify(BASE_PATH)})return;var ok=false;try{var c=document.createElement("canvas");ok=!!(c.getContext("webgl2")||c.getContext("webgl"))}catch(e){}window.__mvWebgl=ok;var h=document.documentElement;h.dataset.stage=ok?"on":"off";setTimeout(function(){if(h.dataset.stage)h.dataset.scene="ready"},9000)})()`;

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  legalName: site.company,
  url: site.url,
  logo: `${site.url}/images/logo.png`,
  email: site.email,
  telephone: site.phoneIntl,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.addressParts.street,
    addressLocality: site.addressParts.locality,
    addressRegion: site.addressParts.region,
    addressCountry: site.addressParts.country,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${plexSans.variable} ${plexMono.variable}`}
      style={cssVars}
      // stageBoot, React yüklenmeden <html>'e data-stage yazar: bu etiketteki öznitelik farkı bilerek vardır.
      // Yalnızca bu etiketi kapsar; içerideki hidrasyon hataları bildirilmeye devam eder.
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <style dangerouslySetInnerHTML={{ __html: cineCss }} />
        <script dangerouslySetInnerHTML={{ __html: stageBoot }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-btn focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
        >
          İçeriğe geç
        </a>
        {/* Sayfa kabuğu (üst menü, alt bilgi) sayfaya göre değişir: ana sayfa kendi sahnesini kurar,
            blog ve 404 components/layout/SiteShell kullanır. */}
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
