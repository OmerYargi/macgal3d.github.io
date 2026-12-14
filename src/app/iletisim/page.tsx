import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MapPin, MessageCircleQuestion, Navigation, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { MapEmbed } from "@/components/ui/MapEmbed";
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

      <section className="bg-soft pb-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl pt-10 text-center">
            <h2 className="section-title">Bizimle iletişime geçin</h2>
            <p className="mt-6 text-lg">
              Sorularınız, projeleriniz, teknik destek veya iş birliği talepleriniz için bize ulaşabilirsiniz.
            </p>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {cards.map((c) => (
              <div key={c.title} className="flex flex-col items-center rounded-[20px] bg-white p-10 text-center">
                <h3 className="text-2xl">{c.title}</h3>
                <p className="mt-5 flex-1 text-lg leading-8">{c.body}</p>
                <a
                  href={c.cta.href}
                  {...(c.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-6 inline-flex items-center gap-2 font-heading text-sm font-medium uppercase text-navy hover:text-primary"
                >
                  <c.cta.icon aria-hidden="true" className="size-4" />
                  {c.cta.label}
                </a>
              </div>
            ))}
          </div>

          {/* Konum */}
          <div id="konum" className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
            <div className="flex flex-col rounded-[20px] bg-white p-8 sm:p-10">
              <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <MapPin aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-6 text-2xl">Bizi ziyaret edin</h3>
              <address className="mt-4 leading-7 not-italic">
                <strong className="block font-heading font-medium text-heading">{site.name}</strong>
                {site.address}
              </address>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <a href={site.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                  <Navigation aria-hidden="true" className="size-4" />
                  Yol tarifi al
                </a>
                <a
                  href={site.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline w-full bg-white"
                >
                  <ExternalLink aria-hidden="true" className="size-4" />
                  Google Haritalar&apos;da aç
                </a>
              </div>
            </div>
            <MapEmbed
              src={site.mapEmbedUrl}
              title={`${site.name} konumu — ${site.address}`}
              className="h-[340px] sm:h-[420px] lg:h-full lg:min-h-[420px]"
            />
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Detaylı Bilgi ve Talepleriniz İçin</h2>
            <p className="mt-6 text-lg">
              Sistemlerimiz hakkında merak ettikleriniz, teknik destek veya iş birliği talepleriniz için bize doğrudan
              yazabilirsiniz.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-[1140px]">
            <h3 className="mb-6 text-3xl">İletişim Formu</h3>
            <ContactForm />
          </div>

          {/* SSS ayrı sayfada (/sss/); burada yalnızca yönlendirme */}
          <Link
            href="/sss/"
            className="group mx-auto mt-20 flex max-w-[1140px] items-center gap-5 rounded-[20px] border border-line bg-soft p-6 transition-colors hover:border-accent/40 hover:bg-white sm:p-7"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
              <MessageCircleQuestion aria-hidden="true" className="size-6" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-lg font-medium text-heading">Sıkça sorulan sorulara göz atın</span>
              <span className="mt-0.5 block text-sm">
                Kurulum süresi, sertifikalar, ödeme yöntemleri ve teknik destek hakkında hızlı cevaplar.
              </span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </>
  );
}
