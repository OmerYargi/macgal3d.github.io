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

      <section className="py-24 lg:py-32">
        <div className="container-x">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="text-lg leading-8">
              <h2 className="text-3xl leading-tight sm:text-[36px]">{p.introTitle}</h2>
              {p.introParagraphs.map((t, i) => (
                <p key={i} className={i === 0 ? "mt-8" : "mt-6"}>
                  <RichText text={t} />
                </p>
              ))}
            </div>
            <Image
              src={p.images[0].src}
              alt={p.images[0].alt}
              width={720}
              height={720}
              preload
              sizes="(min-width: 1024px) 570px, 100vw"
              className="rounded-[20px]"
            />
          </div>

          <div className="mt-28 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Image
              src={p.images[1].src}
              alt={p.images[1].alt}
              width={720}
              height={720}
              sizes="(min-width: 1024px) 570px, 100vw"
              className="rounded-[20px]"
            />
            <div>
              <h2 className="text-3xl sm:text-[36px]">{p.visionTitle}</h2>
              <p className="mt-8 text-lg leading-8">
                {p.vision}
              </p>
            </div>
          </div>

          <div className="mt-28 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="text-3xl sm:text-[36px]">{p.missionTitle}</h2>
              <ul className="mt-8 space-y-6 text-lg leading-8">
                {p.mission.map((m) => (
                  <li key={m} className="flex gap-3">
                    <span aria-hidden="true">•</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <Image
              src={p.images[2].src}
              alt={p.images[2].alt}
              width={720}
              height={720}
              sizes="(min-width: 1024px) 570px, 100vw"
              className="rounded-[20px]"
            />
          </div>
        </div>
      </section>

      {/* İletişim çağrısı */}
      <section className="pb-24 lg:pb-32">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[24px] bg-night-2 px-6 py-16 text-center sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_70%_at_0%_0%,rgb(0_107_239/0.25)_0%,transparent_70%),radial-gradient(40%_70%_at_100%_100%,rgb(0_228_252/0.22)_0%,transparent_70%)]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl leading-tight text-white sm:text-4xl">
                {cta.title}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/75">
                {cta.text}
              </p>
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href={cta.primaryCta.href} className="btn-primary">
                  {cta.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn border border-white/30 text-white hover:bg-white hover:text-navy"
                >
                  <WhatsAppIcon className="size-5" />
                  {cta.whatsappLabel}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
