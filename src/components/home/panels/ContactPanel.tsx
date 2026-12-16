import { ArrowRight, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { contactPage, panels, site } from "@/content/site.config";
import { PanelHead, PanelSectionHead } from "./PanelHead";

const p = contactPage;

const cards = [
  // "Haritada Gör" panel içindeki harita bölümüne kaydırır (Google Haritalar bağlantısı orada)
  { ...p.cards.address, body: site.address, href: "#konum", icon: MapPin },
  { ...p.cards.phone, body: site.phoneIntl, href: site.phoneHref, icon: Phone },
  { ...p.cards.email, body: site.email, href: `mailto:${site.email}`, icon: Mail },
];

/** İletişim paneli (eski /iletisim/ sayfası). Metinler site.config.ts → contactPage'ten gelir. */
export function ContactPanel() {
  return (
    <>
      <PanelHead title={p.title} />

      <section className="section-y">
        <div className="container-x">
          <PanelSectionHead title={p.introTitle} text={p.introText} />

          {/* Adres · telefon · e-posta: ince çizgili üç sütun */}
          <ul className="section-gap grid border-t border-line-strong md:grid-cols-3 md:gap-x-8">
            {cards.map((c) => (
              <li key={c.title} className="flex flex-col border-b border-line py-7 md:border-b-0 md:pb-0">
                <h4 className="t-label text-muted">{c.title}</h4>
                <p className="t-sub mt-4 flex-1 font-normal text-ink">{c.body}</p>
                <a
                  href={c.href}
                  className="mt-6 inline-flex items-center gap-2 self-start text-sm font-medium text-ink transition-colors hover:text-primary"
                >
                  <c.icon aria-hidden="true" className="size-4" />
                  {c.cta}
                </a>
              </li>
            ))}
          </ul>

          {/* Konum */}
          <div id="konum" className="section-gap grid scroll-mt-24 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="card flex flex-col p-7 sm:p-9 lg:col-span-4">
              <h4 className="t-heading">{p.visitTitle}</h4>
              <address className="mt-4 leading-7 not-italic">
                <strong className="block font-medium text-ink">{site.name}</strong>
                {site.address}
              </address>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <a href={site.directionsUrl} target="_blank" rel="noopener noreferrer" className="cine-btn cine-btn-primary w-full justify-center">
                  <Navigation aria-hidden="true" className="size-4" />
                  {p.directions}
                </a>
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="cine-btn cine-btn-ghost w-full justify-center">
                  <ExternalLink aria-hidden="true" className="size-4" />
                  {p.openInMaps}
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
              <h3 className="t-title">{p.formIntroTitle}</h3>
              <p className="mt-5 max-w-[30rem] leading-7">{p.formIntroText}</p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <h4 className="t-heading mb-7">{p.formTitle}</h4>
              <ContactForm />
            </div>
          </div>

          {/* SSS ayrı paneldedir; burada yalnızca yönlendirme */}
          <a
            href={`#${panels.faq.id}`}
            className="group section-gap flex items-center gap-5 border-y border-line-strong py-6 transition-colors hover:border-ink"
          >
            <span className="flex-1">
              <span className="t-sub block text-ink">{p.faqLinkTitle}</span>
              <span className="mt-1 block text-sm">{p.faqLinkText}</span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-5 shrink-0 text-ink transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
            />
          </a>
        </div>
      </section>
    </>
  );
}
