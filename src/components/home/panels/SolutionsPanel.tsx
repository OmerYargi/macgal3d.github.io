import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { Icon } from "@/components/ui/Icon";
import { home, solutionsPage } from "@/content/site.config";
import { PanelHead, PanelSectionHead } from "./PanelHead";

const p = solutionsPage;
const platform = home.platform;

/** Çözümler paneli (eski /cozumler/ sayfası). Metinlerin tamamı site.config.ts → solutionsPage'ten gelir. */
export function SolutionsPanel() {
  return (
    <>
      <PanelHead title={p.title} />

      {/* 1 — Terminal ve kabul ettiği ödeme türleri */}
      <section className="section-y">
        <div className="container-x">
          <PanelSectionHead title={p.introTitle} text={p.introText} />
          <ul className="section-gap grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {p.cardTypes.map((c) => (
              <li key={c.img}>
                {/* Görsellerin zemini beyazdır; koyu sayfada beyaz bir karo olarak durur */}
                <div className="overflow-hidden rounded-media bg-white">
                  <Image
                    src={c.img}
                    alt={`MOBVEND terminali ile ${c.title}`}
                    width={512}
                    height={512}
                    sizes="(min-width: 1024px) 25vw, 45vw"
                    className="w-full"
                  />
                </div>
                <h4 className="t-sub mt-4">{c.title}</h4>
              </li>
            ))}
          </ul>
          <p className="t-lead mt-10 max-w-[44rem] lg:mt-14">{p.cardTypesNote}</p>
        </div>
      </section>

      {/* 2 — Önerme */}
      <section className="section-y border-y border-line bg-surface">
        <div className="container-x grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h3 className="t-title lg:col-span-7">{p.bandTitle}</h3>
          <p className="t-lead lg:col-span-4 lg:col-start-9">{p.bandText}</p>
        </div>
      </section>

      {/* 3 — Terminalin öne çıkan özellikleri */}
      <section className="section-y">
        <div className="container-x">
          <div className="grid gap-x-8 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="t-title">{p.futureTitle}</h3>
              <p className="mt-6 max-w-[34rem] leading-7">{p.futureText}</p>
              <a href={p.futureCta.href} className="cine-btn cine-btn-primary mt-9">
                {p.futureCta.label} <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </div>
            <ul className="grid gap-x-8 border-t border-line-strong sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
              {p.terminalFeatures.map((f) => (
                <li key={f.title} className="border-b border-line py-7">
                  <Icon name={f.icon} strokeWidth={1.5} className="size-6 text-primary" />
                  <h4 className="t-sub mt-5">{f.title}</h4>
                  <p className="mt-2.5 text-[0.9375rem] leading-6">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 — Teknik özellikler */}
          <div className="mt-[clamp(4rem,9vw,8.5rem)] grid items-center gap-x-8 gap-y-12 lg:grid-cols-12">
            <div className="rounded-media border border-line bg-surface px-6 py-12 sm:py-16 lg:col-span-5">
              {/* Terminal görselinin ekranı şeffaf; arkasında ekran videosu oynar */}
              <div className="relative mx-auto flex w-[62%] max-w-[18rem] items-center justify-center">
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
            <div className="lg:col-span-6 lg:col-start-7">
              <h3 className="t-title">{p.specsTitle}</h3>
              <dl className="mt-8 border-t border-line-strong">
                {p.specs.map(([k, v]) => (
                  <div key={k} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[11rem_1fr]">
                    <dt className="t-label pt-1 text-muted">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 5 — Entegrasyon */}
      <section className="section-y border-t border-line">
        <div className="container-x grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <h3 className="t-title lg:col-span-5">{p.integrationsTitle}</h3>
          <ul className="border-t border-line-strong lg:col-span-6 lg:col-start-7">
            {p.integrations.map((t) => (
              <li key={t} className="t-sub flex gap-4 border-b border-line py-5 font-normal text-ink">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6 — Platform özellikleri (ana sayfadaki "Platform" durağının ayrıntısı) */}
      <section className="section-y border-t border-line">
        <div className="container-x">
          <PanelSectionHead title={platform.featuresTitle} text={platform.featuresText} />
          <ul className="section-gap grid gap-x-8 border-t border-line-strong sm:grid-cols-2 lg:grid-cols-3">
            {platform.features.map((f) => (
              <li key={f.title} className="border-b border-line py-7">
                <Icon name={f.icon} strokeWidth={1.5} className="size-6 text-primary" />
                <h4 className="t-sub mt-5">{f.title}</h4>
                <p className="mt-2.5 text-[0.9375rem] leading-6">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
