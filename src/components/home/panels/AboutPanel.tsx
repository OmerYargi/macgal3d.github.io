import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/icons";
import { RichText } from "@/components/ui/RichText";
import { aboutPage, home, site } from "@/content/site.config";
import { PanelHead } from "./PanelHead";

const p = aboutPage;
const cta = home.contact;
const refs = home.testimonials;

/** Hakkımızda paneli (eski /hakkimizda/ sayfası). Metinler site.config.ts → aboutPage'ten gelir. */
export function AboutPanel() {
  return (
    <>
      <PanelHead title={p.title} />

      <section className="section-y">
        <div className="container-x">
          {/* Tanıtım: başlık solda, metin sağ sütunda */}
          <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
            <h3 className="t-title lg:col-span-5">{p.introTitle}</h3>
            <div className="lg:col-span-6 lg:col-start-7">
              {p.introParagraphs.map((t, i) => (
                <p key={i} className={i === 0 ? "t-lead text-ink" : "mt-5 leading-7"}>
                  <RichText text={t} />
                </p>
              ))}
            </div>
          </div>

          {/* Sahadan görüntüler */}
          <div className="section-gap grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {p.images.map((img, i) => (
              <Image
                key={img.src}
                src={img.src}
                alt={img.alt}
                width={720}
                height={720}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className={`w-full rounded-media object-cover ${
                  i === 0 ? "col-span-2 aspect-[3/2] lg:col-span-1 lg:aspect-square" : "aspect-square"
                }`}
              />
            ))}
          </div>

          {/* Vizyon ve misyon: ince çizgili satırlar */}
          <div className="section-gap border-t border-line-strong">
            <div className="grid gap-x-8 gap-y-4 border-b border-line py-10 lg:grid-cols-12 lg:py-14">
              <h3 className="t-heading lg:col-span-4">{p.visionTitle}</h3>
              <p className="t-lead max-w-[46rem] text-ink lg:col-span-7 lg:col-start-6">{p.vision}</p>
            </div>
            <div className="grid gap-x-8 gap-y-4 pt-10 lg:grid-cols-12 lg:pt-14">
              <h3 className="t-heading lg:col-span-4">{p.missionTitle}</h3>
              <ul className="max-w-[46rem] lg:col-span-7 lg:col-start-6">
                {p.mission.map((m) => (
                  <li key={m} className="flex gap-4 border-b border-line py-4 leading-7 first:pt-0 last:border-b-0 last:pb-0">
                    <span aria-hidden="true" className="mt-[0.72em] size-1.5 shrink-0 bg-primary" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Müşteri yorumları: site.config.ts → home.testimonials.enabled (varsayılan kapalı, bkz. K4) */}
      {refs.enabled && (
        <section id={refs.id} className="section-y border-t border-line">
          <div className="container-x">
            <p className="t-label text-primary">{refs.eyebrow}</p>
            <h3 className="t-title mt-5 max-w-[22ch]">{refs.title}</h3>
            <ul className="section-gap grid gap-x-10 md:grid-cols-3">
              {refs.items.map((q) => (
                <li key={q.name} className="border-t border-line-strong py-7">
                  <figure className="flex h-full flex-col">
                    <p className="t-sub text-ink">{q.highlight}</p>
                    <blockquote className="mt-4 flex-1 text-[0.9375rem] leading-7">{q.text}</blockquote>
                    <figcaption className="mt-6 text-sm text-muted">
                      <span className="block font-medium text-ink">{q.name}</span>
                      {q.role}
                      {q.company && !q.company.includes("DOLDURULACAK") ? ` · ${q.company}` : ""}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* İletişim çağrısı */}
      <section className="section-y border-t border-line">
        <div className="container-x grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h3 className="t-title">{cta.title}</h3>
            <p className="t-lead mt-5 max-w-[36rem]">{cta.text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <a href={cta.primaryCta.href} className="cine-btn cine-btn-primary">
              {cta.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
            </a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="cine-btn cine-btn-ghost">
              <WhatsAppIcon className="size-5" />
              {cta.whatsappLabel}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
