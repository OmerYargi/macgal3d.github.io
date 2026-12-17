import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { walletPage } from "@/content/site.config";
import { PanelHead, PanelSectionHead } from "./PanelHead";

const p = walletPage;

/** Personel Kart paneli (K32). Metinler ve görseller site.config.ts → walletPage'ten gelir. */
export function WalletPanel() {
  return (
    <>
      <PanelHead title={p.title} lead={p.lead} />

      {/* 1 — Dört adım */}
      <section className="section-y">
        <div className="container-x grid items-center gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="rounded-media border border-line bg-surface lg:col-span-6">
            <Image src={p.heroImage.src} alt={p.heroImage.alt} width={p.heroImage.w} height={p.heroImage.h} sizes="(min-width: 1024px) 48vw, 92vw" className="w-full" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h3 className="t-title">{p.stepsTitle}</h3>
            <p className="mt-5 leading-7">{p.stepsText}</p>
            <ol className="mt-8 border-t border-line-strong">
              {p.steps.map((s) => (
                <li key={s.title} className="flex gap-5 border-b border-line py-5">
                  <Icon name={s.icon} strokeWidth={1.5} className="mt-0.5 size-6 shrink-0 text-primary" />
                  <div>
                    <h4 className="t-sub">{s.title}</h4>
                    <p className="mt-1.5 text-[0.9375rem] leading-6">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 2 — Kullanım alanları */}
      <section className="section-y border-y border-line bg-surface">
        <div className="container-x">
          <PanelSectionHead title={p.venuesTitle} text={p.venuesText} />
          <ul className="section-gap grid gap-x-8 gap-y-12 lg:grid-cols-3">
            {p.venues.map((v) => (
              <li key={v.title}>
                <Image src={v.img} alt={v.alt} width={1280} height={794} sizes="(min-width: 1024px) 31vw, 92vw" className="w-full rounded-media border border-line" />
                <h4 className="t-sub mt-5">{v.title}</h4>
                <p className="mt-2.5 text-[0.9375rem] leading-6">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 — Yönetim */}
      <section className="section-y">
        <div className="container-x">
          <PanelSectionHead title={p.manageTitle} text={p.manageText} />
          <ul className="section-gap grid gap-x-8 border-t border-line-strong sm:grid-cols-2 lg:grid-cols-3">
            {p.manage.map((f) => (
              <li key={f.title} className="border-b border-line py-7">
                <Icon name={f.icon} strokeWidth={1.5} className="size-6 text-primary" />
                <h4 className="t-sub mt-5">{f.title}</h4>
                <p className="mt-2.5 text-[0.9375rem] leading-6">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4 — Kartın yapısı */}
      <section className="section-y border-t border-line">
        <div className="container-x grid items-center gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="t-title">{p.anatomyTitle}</h3>
            <p className="mt-5 leading-7">{p.anatomyText}</p>
            <dl className="mt-8 border-t border-line-strong">
              {p.anatomy.map(([k, v]) => (
                <div key={k} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="t-label pt-1 text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-media border border-line bg-surface lg:col-span-6 lg:col-start-7">
            <Image src={p.anatomyImage.src} alt={p.anatomyImage.alt} width={p.anatomyImage.w} height={p.anatomyImage.h} sizes="(min-width: 1024px) 48vw, 92vw" className="w-full" />
          </div>
        </div>
      </section>

      {/* 5 — İletişim */}
      <section className="section-y border-t border-line bg-surface">
        <div className="container-x grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h3 className="t-title">{p.ctaTitle}</h3>
            <p className="t-lead mt-6 max-w-[38rem]">{p.ctaText}</p>
            <a href={p.cta.href} className="cine-btn cine-btn-primary mt-9">
              {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </div>
          <p className="text-sm leading-6 text-muted lg:col-span-4 lg:col-start-9">{p.note}</p>
        </div>
      </section>
    </>
  );
}
