import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { WhatsAppIcon } from "@/components/layout/icons";
import { site } from "@/lib/site";
import { RichText } from "@/components/ui/RichText";
import { aboutPage, home } from "@/content/site.config";

const p = aboutPage;
const cta = home.contact;

export const metadata: Metadata = {
  title: p.metaTitle,
  description: p.metaDescription,
  alternates: { canonical: "/hakkimizda/" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero title={p.title} crumb={p.title} />

      <section className="section-y">
        <div className="container-x">
          {/* Tanıtım: başlık solda, metin sağ sütunda */}
          <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
            <h2 className="t-title lg:col-span-5">{p.introTitle}</h2>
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
                preload={i === 0}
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
              <h2 className="t-heading lg:col-span-4">{p.visionTitle}</h2>
              <p className="t-lead max-w-[46rem] text-ink lg:col-span-7 lg:col-start-6">{p.vision}</p>
            </div>
            <div className="grid gap-x-8 gap-y-4 pt-10 lg:grid-cols-12 lg:pt-14">
              <h2 className="t-heading lg:col-span-4">{p.missionTitle}</h2>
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

      {/* İletişim çağrısı */}
      <section className="section-y border-t border-line">
        <div className="container-x grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="t-title">{cta.title}</h2>
            <p className="t-lead mt-5 max-w-[36rem]">{cta.text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Link href={cta.primaryCta.href} className="btn-primary">
              {cta.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              <WhatsAppIcon className="size-5" />
              {cta.whatsappLabel}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
