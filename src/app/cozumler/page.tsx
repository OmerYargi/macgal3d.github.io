import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { SectionHead } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { solutionsPage } from "@/content/site.config";

const p = solutionsPage;

export const metadata: Metadata = {
  title: p.metaTitle,
  description: p.metaDescription,
  alternates: { canonical: "/cozumler/" },
};

export default function SolutionsPage() {
  return (
    <>
      <PageHero title={p.title} crumb={p.title} />

      <section className="pt-24 lg:pt-32">
        <div className="container-x">
          <SectionHead title={p.introTitle} text={p.introText} />
          <ul className="mt-16 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {p.cardTypes.map((c) => (
              <li key={c.img} className="text-center">
                <Image
                  src={c.img}
                  alt={`MOBVEND terminali ile ${c.title}`}
                  width={512}
                  height={512}
                  sizes="(min-width: 1024px) 280px, 45vw"
                />
                <h3 className="mt-4 text-lg">{c.title}</h3>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-xl pb-24 text-center leading-7 lg:pb-32">
            {p.cardTypesNote}
          </p>
        </div>

        <div className="bg-night-2 py-24">
          <div className="container-x text-center">
            <h2 className="mx-auto max-w-5xl text-3xl leading-tight text-white sm:text-[44px]">
              {p.bandTitle}
            </h2>
            <p className="mx-auto mt-8 max-w-4xl text-xl leading-8 text-white/90">
              {p.bandText}
            </p>
          </div>
        </div>

        <div className="container-x py-24 lg:py-32">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div className="grid gap-6 sm:grid-cols-2">
              {p.terminalFeatures.map((f, i) => (
                <div key={f.title} className={`card p-8 text-center ${i % 2 ? "sm:translate-y-8" : ""}`}>
                  <Icon name={f.icon} strokeWidth={1.5} className="mx-auto size-11 text-accent" />
                  <h3 className="mt-5 text-xl">{f.title}</h3>
                  <p className="mt-3 text-[15px] leading-6">{f.text}</p>
                </div>
              ))}
            </div>
            <div>
              <h2 className="text-3xl leading-tight sm:text-[36px]">
                {p.futureTitle}
              </h2>
              <p className="mt-6 text-lg leading-8">
                {p.futureText}
              </p>
              <Link href={p.futureCta.href} className="btn-primary mt-10">
                {p.futureCta.label} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <div className="mt-28 grid items-center gap-16 lg:grid-cols-2">
            <div className="relative mx-auto w-full max-w-[470px]">
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 rounded-b-full bg-blue" />
              <Image src="/images/dots4.svg" alt="" width={115} height={115} className="absolute top-[25%] -left-6" />
              {/* Terminal görselinin ekranı şeffaf; arkasında ekran videosu oynar (orijinaldeki gibi) */}
              <div className="relative mx-auto flex w-[62%] items-center justify-center">
                <LazyVideo src="/images/mobvend-video.mp4" className="absolute w-[66%] -translate-x-px" />
                <Image
                  src="/images/mobvend-terminal.webp"
                  alt="MOBVEND akıllı ödeme terminali"
                  width={1676}
                  height={2436}
                  sizes="300px"
                  className="relative"
                />
              </div>
            </div>
            <div>
              <h3 className="text-3xl">{p.specsTitle}</h3>
              <dl className="mt-8 space-y-3">
                {p.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt className="inline font-bold text-heading/80">{k}: </dt>
                    <dd className="inline">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-28 text-center">
            <h2 className="text-3xl sm:text-4xl">{p.integrationsTitle}</h2>
            <ul className="mx-auto mt-8 inline-flex flex-col gap-4 text-left">
              {p.integrations.map((t) => (
                <li key={t} className="flex items-center gap-3 font-heading text-lg text-heading sm:text-xl">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue/10 text-blue">
                    <Check aria-hidden="true" className="size-4" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
