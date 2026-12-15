import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { SectionHead } from "@/components/ui/Section";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "MOBVEND ile iletişime geçin: akıllı ödeme terminali, telemetri ve uzaktan yönetim çözümleri için teknik destek, teklif ve iş birliği talepleriniz.",
  alternates: { canonical: "/iletisim/" },
};

const cards = [
  {
    title: "Adres",
    body: site.address,
    // Sayfa içindeki harita bölümüne kaydırır (Google Haritalar bağlantısı orada)
    cta: { label: "Haritada Gör", href: "#konum", icon: MapPin, external: false },
  },
  {
    title: "İletişim Telefonu",
    body: site.phoneIntl,
    cta: { label: "Bize Ulaşın", href: site.phoneHref, icon: Phone, external: false },
  },
  {
    title: "E-Posta",
    body: site.email,
    cta: { label: "Mail Gönderin", href: `mailto:${site.email}`, icon: Mail, external: false },
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero title="İletişim" crumb="İletişim" />

      <section className="section-y">
        <div className="container-x">
          <SectionHead
            title="Bizimle iletişime geçin"
            text="Sorularınız, projeleriniz, teknik destek veya iş birliği talepleriniz için bize ulaşabilirsiniz."
          />

          {/* Adres · telefon · e-posta: kart yerine ince çizgili üç sütun */}
          <ul className="section-gap grid border-t border-line-strong md:grid-cols-3 md:gap-x-8">
            {cards.map((c) => (
              <li key={c.title} className="flex flex-col border-b border-line py-7 md:border-b-0 md:pb-0">
                <h3 className="t-label text-muted">{c.title}</h3>
                <p className="t-sub mt-4 flex-1 font-normal text-ink">{c.body}</p>
                <a
                  href={c.cta.href}
                  {...(c.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-6 inline-flex items-center gap-2 self-start text-sm font-medium text-ink transition-colors hover:text-primary"
                >
                  <c.cta.icon aria-hidden="true" className="size-4" />
                  {c.cta.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Konum */}
          <div id="konum" className="section-gap grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="card flex flex-col p-7 sm:p-9 lg:col-span-4">
              <h3 className="t-heading">Bizi ziyaret edin</h3>
              <address className="mt-4 leading-7 not-italic">
                <strong className="block font-medium text-ink">{site.name}</strong>
                {site.address}
              </address>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <a href={site.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                  <Navigation aria-hidden="true" className="size-4" />
                  Yol tarifi al
                </a>
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full">
                  <ExternalLink aria-hidden="true" className="size-4" />
                  Google Haritalar&apos;da aç
                </a>
              </div>
            </div>
            <MapEmbed
              src={site.mapEmbedUrl}
              title={`${site.name} konumu — ${site.address}`}
              className="h-[340px] sm:h-[420px] lg:col-span-8 lg:h-full lg:min-h-[440px]"
            />
          </div>
        </div>
      </section>

      <section className="section-y border-t border-line">
        <div className="container-x">
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="t-title">Detaylı Bilgi ve Talepleriniz İçin</h2>
              <p className="mt-5 max-w-[30rem] leading-7">
                Sistemlerimiz hakkında merak ettikleriniz, teknik destek veya iş birliği talepleriniz için bize doğrudan
                yazabilirsiniz.
              </p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <h3 className="t-heading mb-7">İletişim Formu</h3>
              <ContactForm />
            </div>
          </div>

          {/* SSS ayrı sayfada (/sss/); burada yalnızca yönlendirme */}
          <Link
            href="/sss/"
            className="group section-gap flex items-center gap-5 border-y border-line-strong py-6 transition-colors hover:border-ink"
          >
            <span className="flex-1">
              <span className="t-sub block text-ink">Sıkça sorulan sorulara göz atın</span>
              <span className="mt-1 block text-sm">
                Kurulum süresi, sertifikalar, ödeme yöntemleri ve teknik destek hakkında hızlı cevaplar.
              </span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-5 shrink-0 text-ink transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </>
  );
}
