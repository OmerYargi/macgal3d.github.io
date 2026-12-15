import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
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
const c = theme.colors;
const cssVars = {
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
} as React.CSSProperties;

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
    >
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-btn focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
        >
          İçeriğe geç
        </a>
        <Header />
        <main id="main" className="flex-1 overflow-x-clip">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <CookieConsent />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
