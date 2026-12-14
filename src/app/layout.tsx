import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { site, theme } from "@/content/site.config";
import "./globals.css";

// Fontlar: Google Fonts (SIL Open Font License), build sırasında indirilip siteyle birlikte sunulur.
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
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
  themeColor: theme.colors.night,
  colorScheme: "light dark",
};

/** site.config.ts renkleri → CSS değişkenleri (globals.css'teki @theme inline bunları kullanır) */
const c = theme.colors;
const cssVars = {
  "--c-cyan": c.cyan,
  "--c-sky": c.sky,
  "--c-blue": c.blue,
  "--c-accent": c.accent,
  "--c-primary": c.primary,
  "--c-primary-dark": c.primaryDark,
  "--c-alert": c.alert,
  "--c-night": c.night,
  "--c-night2": c.night2,
  "--c-navy": c.navy,
  "--c-heading": c.heading,
  "--c-body": c.body,
  "--c-mist": c.mist,
  "--c-soft": c.soft,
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
      className={`${outfit.variable} ${dmSans.variable}`}
      style={cssVars}
    >
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-navy"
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
