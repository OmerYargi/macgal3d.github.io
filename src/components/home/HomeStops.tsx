import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { home, site, type StopKey } from "@/content/site.config";
import { WhatsAppIcon } from "@/components/layout/icons";
import { Icon } from "@/components/ui/Icon";
import { RotatingWords } from "@/components/ui/RotatingWords";
import { STOP_ORDER } from "@/components/three/stops";

/**
 * Ana sayfanın HTML katmanı (sunucuda render edilir).
 * Her durak gerçek bir <section> bölümüdür: arama motorları, ekran okuyucular, klavye ve
 * WebGL/JS olmayan tarayıcılar içeriğin tamamına erişir. 3D sahne bu bölümlerin arkasında
 * sabit durur ve `data-stop-index` değerlerine göre kamerayı taşır.
 *
 * Yerleşim: metin kart içinde değil, doğrudan sayfa ızgarasında durur (12 sütun). Masaüstünde
 * metin bir yanda, 3D nesne öbür yandadır; metnin arkasındaki zemin `.stop::before` ile
 * sayfa rengine erir (globals.css). Telefonda 3D üstte, metin altta düz zemindedir.
 */

const idx = (k: StopKey) => STOP_ORDER.indexOf(k);

/** Giriş animasyonunda sıra numarası (globals.css → .hero-enter) */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Stop({
  stop,
  id,
  labelledBy,
  children,
  wide = false,
}: {
  stop: StopKey;
  id: string;
  labelledBy: string;
  children: ReactNode;
  /** Çok içerikli duraklar için daha geniş metin sütunu */
  wide?: boolean;
}) {
  const side = home.layout[stop];
  const span = wide ? "wide:col-span-7 wide:xl:col-span-6" : "wide:col-span-6 wide:xl:col-span-5";
  const start = side === "right" ? (wide ? "wide:col-start-6 wide:xl:col-start-7" : "wide:col-start-7 wide:xl:col-start-8") : "";
  return (
    <section
      id={id}
      data-stop-index={idx(stop)}
      data-side={side}
      aria-labelledby={labelledBy}
      className="stop flex min-h-[100svh] flex-col justify-end wide:justify-center"
    >
      <SceneWindow />
      <div className="stop-body pt-6 pb-20 wide:py-[calc(var(--header-h)+3.5rem)]">
        <div className="container-x grid wide:grid-cols-12 wide:gap-x-8">
          <div className={`${span} ${start}`}>{children}</div>
        </div>
      </div>
    </section>
  );
}

/**
 * Telefonda 3D sahnenin göründüğü boşluk (metin bunun altındadır). `data-stop-window`:
 * kaydırma eşlemesi durağı bu pencerenin ortasına sabitler (bkz. three/scroll-store.ts).
 */
function SceneWindow() {
  return <div aria-hidden="true" data-stop-window="" className="h-[46svh] shrink-0 wide:hidden" />;
}

/** Modül adı: durağın hangi ürün modülünü anlattığını söyler (sağ kenardaki gezginle aynı sözlük) */
function Label({ children }: { children: ReactNode }) {
  return <p className="t-label text-primary">{children}</p>;
}

function Title({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="t-title mt-5">
      {children}
    </h2>
  );
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="t-lead mt-6 max-w-[36rem]">{children}</p>;
}

/** Yetenek listesi: ince çizgili iki sütun (rozet/"chip" yok) */
function Capabilities({ items, label }: { items: readonly string[]; label: string }) {
  return (
    <ul aria-label={label} className="mt-9 grid max-w-[36rem] grid-cols-2 gap-x-8">
      {items.map((c) => (
        <li key={c} className="flex items-center gap-3 border-t border-line py-3.5 text-[0.9375rem] leading-snug text-ink">
          <span aria-hidden="true" className="size-1.5 shrink-0 bg-primary" />
          {c}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ duraklar */

function Hero() {
  const h = home.hero;
  return (
    <section
      id={h.id}
      data-stop-index={idx("hero")}
      data-side={home.layout.hero}
      aria-labelledby="hero-title"
      className="stop flex min-h-[100svh] flex-col justify-end wide:justify-center"
    >
      <SceneWindow />
      <div className="stop-body pt-6 pb-16 wide:py-[calc(var(--header-h)+2rem)]">
        <div className="container-x grid wide:grid-cols-12 wide:gap-x-8">
          <div className="hero-enter wide:col-span-8 wide:xl:col-span-7">
            <h1 id="hero-title" className="t-display" style={order(0)}>
              {h.titleLead}
              <RotatingWords words={h.rotatingWords} />
            </h1>
            <p className="t-lead mt-7 max-w-[34rem] wide:mt-9" style={order(1)}>
              {h.text}
            </p>
            <div className="mt-9 flex flex-wrap gap-3 wide:mt-11" style={order(2)}>
              <Link href={h.primaryCta.href} className="btn-primary">
                {h.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href={h.secondaryCta.href} className="btn-secondary">
                {h.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container-x absolute inset-x-0 bottom-8 hidden wide:block">
        <a href={`#${home.payment.id}`} className="t-label inline-flex items-center gap-3 text-muted transition-colors hover:text-ink">
          <ArrowDown aria-hidden="true" className="size-4" />
          {h.scrollHint}
        </a>
      </div>
    </section>
  );
}

function Payment() {
  const p = home.payment;
  return (
    <Stop stop="payment" id={p.id} labelledBy="pay-title">
      <Label>{p.eyebrow}</Label>
      <Title id="pay-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      <Capabilities items={p.capabilities} label="Desteklenen ödeme türleri" />
      <p className="mt-10 text-sm text-muted">{p.paymentsLabel}</p>
      <ul className="mt-4 grid max-w-[36rem] grid-cols-3 gap-2 sm:grid-cols-6">
        {p.payments.map((m) => (
          <li key={m.name} className="grid h-14 place-items-center rounded-btn border border-line bg-surface px-2">
            <Image src={m.src} alt={m.name} width={100} height={78} sizes="64px" className="h-9 w-auto object-contain" />
          </li>
        ))}
      </ul>
    </Stop>
  );
}

function Integration() {
  const p = home.integration;
  return (
    <Stop stop="integration" id={p.id} labelledBy="int-title">
      <Label>{p.eyebrow}</Label>
      <Title id="int-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      <ul aria-label={p.brandsLabel} className="mt-9 grid max-w-[36rem] grid-cols-2 gap-2 sm:grid-cols-3">
        {p.brands.map((b) => (
          <li key={b.name} className="grid h-16 place-items-center rounded-btn border border-line bg-surface px-4">
            <Image src={b.src} alt={b.name} width={b.w} height={b.h} sizes="140px" className="max-h-8 w-auto object-contain" />
          </li>
        ))}
      </ul>
      <dl className="mt-9 max-w-[36rem] border-b border-line">
        {p.specs.map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
            <dt className="text-[0.9375rem] text-muted">{s.label}</dt>
            <dd className="text-right font-mono text-sm font-medium text-ink">{s.value}</dd>
          </div>
        ))}
      </dl>
    </Stop>
  );
}

function Telemetry() {
  const p = home.telemetry;
  const st = home.stats;
  return (
    <Stop stop="telemetry" id={p.id} labelledBy="tel-title">
      <Label>{p.eyebrow}</Label>
      <Title id="tel-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      <Capabilities items={p.capabilities} label="Telemetri yetenekleri" />
      {st.enabled && (
        <div className="mt-10 max-w-[36rem] border-t border-line-strong pt-6">
          <p className="t-label text-muted">{st.label}</p>
          <dl className="mt-5 grid grid-cols-3 gap-6">
            {st.items.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm leading-5 text-muted">{s.label}</dt>
                <dd className="text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
                  {s.value}
                </dd>
                <dd className="sr-only">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Stop>
  );
}

function Stock() {
  const p = home.stock;
  return (
    <Stop stop="stock" id={p.id} labelledBy="stock-title">
      <Label>{p.eyebrow}</Label>
      <Title id="stock-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      <p className="mt-5 max-w-[36rem] leading-7">{p.note}</p>
      <Capabilities items={p.capabilities} label="Stok takibi yetenekleri" />
    </Stop>
  );
}

function Reports() {
  const p = home.reports;
  return (
    <Stop stop="reports" id={p.id} labelledBy="rep-title">
      <Label>{p.eyebrow}</Label>
      <Title id="rep-title">
        {p.titleLead} {p.titleHighlight}
      </Title>
      <Lead>{p.text}</Lead>
      {/* Filtre satırı: paragraftaki filtrelemenin görsel özeti (dekoratif) */}
      <div aria-hidden="true" className="mt-8 flex flex-wrap items-center gap-2">
        <span className="t-label pr-2 text-muted">{p.filtersLabel}</span>
        {p.filters.map((f) => (
          <span key={f.label} className="inline-flex items-center gap-2 rounded-btn border border-line-strong px-3 py-2 text-sm leading-none text-ink">
            <Icon name={f.icon} className="size-3.5 text-muted" />
            {f.label}
          </span>
        ))}
      </div>
      <ul className="mt-8 max-w-[36rem] border-b border-line">
        {p.insights.map((it) => (
          <li key={it.title} className="flex items-start gap-4 border-t border-line py-4">
            <Icon name={it.icon} className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.6} />
            <span>
              <span className="block font-medium text-ink">{it.title}</span>
              <span className="mt-0.5 block text-[0.9375rem] leading-6">{it.text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-7 flex max-w-[36rem] flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Link href={p.link.href} className="link-arrow">
          {p.link.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <p className="text-xs text-muted">{p.disclaimer}</p>
      </div>
    </Stop>
  );
}

function Platform() {
  const p = home.platform;
  return (
    <Stop stop="platform" id={p.id} labelledBy="plat-title" wide>
      <Label>{p.eyebrow}</Label>
      <Title id="plat-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      {/* Renkler 3D sahnedeki üç halkanın lejantıdır */}
      <ul aria-label="Modüller" className="mt-7 flex flex-wrap gap-x-7 gap-y-2">
        {p.modules.map((m) => (
          <li key={m.key} className="inline-flex items-center gap-2.5 text-[0.9375rem] text-ink">
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: m.color }} />
            {m.label}
          </li>
        ))}
      </ul>
      <div className="mt-10 border-t border-line-strong pt-7">
        <h3 className="t-sub">{p.featuresTitle}</h3>
        <p className="mt-2 max-w-[36rem] text-[0.9375rem] leading-6">{p.featuresText}</p>
        <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {p.features.map((f) => (
            <li key={f.title} className="flex gap-4 border-t border-line py-4">
              <Icon name={f.icon} className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.6} />
              <span>
                <span className="block font-medium text-ink">{f.title}</span>
                <span className="mt-0.5 block text-sm leading-6">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Link href={p.cta.href} className="btn-primary mt-8">
        {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </Stop>
  );
}

function Applications() {
  const p = home.applications;
  return (
    <Stop stop="applications" id={p.id} labelledBy="app-title">
      <Label>{p.eyebrow}</Label>
      <Title id="app-title">{p.title}</Title>
      <Lead>{p.text}</Lead>
      <ul className="mt-9 grid max-w-[36rem] gap-x-8 border-b border-line sm:grid-cols-2">
        {p.items.map((a) => (
          <li key={a.title} className="flex items-center gap-4 border-t border-line py-4">
            <Icon name={a.icon} className="size-5 shrink-0 text-primary" strokeWidth={1.6} />
            <h3 className="text-[0.9375rem] leading-snug font-normal tracking-normal text-ink">{a.title}</h3>
          </li>
        ))}
      </ul>
      <Link href={p.cta.href} className="btn-primary mt-9">
        {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </Stop>
  );
}

function Testimonials() {
  const t = home.testimonials;
  if (!t.enabled) return null;
  return (
    // Ayrı bir 3D durağı yoktur; düz zeminli bir ara bölümdür
    <section id={t.id} aria-labelledby="ref-title" className="relative z-10 border-y border-line bg-paper py-28">
      <div className="container-x">
        <p className="t-label text-primary">{t.eyebrow}</p>
        <h2 id="ref-title" className="t-title mt-5 max-w-[22ch]">
          {t.title}
        </h2>
        <ul className="mt-14 grid gap-x-10 md:grid-cols-3">
          {t.items.map((q) => (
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
  );
}

function Contact() {
  const p = home.contact;
  return (
    <section
      id={p.id}
      data-stop-index={idx("contact")}
      data-side={home.layout.contact}
      aria-labelledby="contact-title"
      className="stop flex min-h-[112svh] flex-col justify-end"
    >
      <SceneWindow />
      {/* masaüstünde logo metnin üstündeki boşlukta durur */}
      <div aria-hidden="true" className="hidden h-[42svh] wide:block" />
      <div className="stop-body pt-6 pb-20 wide:pb-28">
        <div className="container-x">
          <div className="mx-auto max-w-[52rem] text-center">
            <h2 id="contact-title" className="t-page">
              {p.title}
            </h2>
            <p className="t-lead mx-auto mt-7 max-w-[38rem]">{p.text}</p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={p.primaryCta.href} className="btn-primary">
                {p.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                <WhatsAppIcon className="size-5" />
                {p.whatsappLabel}
              </a>
            </div>
          </div>
          <address className="mt-16 grid border-b border-line not-italic md:grid-cols-12 md:gap-x-8 wide:mt-20">
            <div className="border-t border-line-strong py-6 md:col-span-3">
              <p className="t-label text-muted">{p.labels.phone}</p>
              <a href={site.phoneHref} className="mt-3 inline-block font-mono text-lg text-ink transition-colors hover:text-primary">
                {site.phoneDisplay}
              </a>
            </div>
            <div className="border-t border-line-strong py-6 md:col-span-4">
              <p className="t-label text-muted">{p.labels.email}</p>
              <a href={`mailto:${site.email}`} className="mt-3 inline-block font-mono text-lg text-ink transition-colors hover:text-primary">
                {site.email}
              </a>
            </div>
            <div className="border-t border-line-strong py-6 md:col-span-5">
              <p className="t-label text-muted">{p.labels.address}</p>
              <p className="mt-3 max-w-[30rem] leading-7 text-ink">{site.address}</p>
              <a href={site.directionsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3 text-[0.9375rem]">
                {p.labels.directions}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </address>
        </div>
      </div>
    </section>
  );
}

export function HomeStops() {
  return (
    <>
      <Hero />
      <Payment />
      <Integration />
      <Telemetry />
      <Stock />
      <Reports />
      <Platform />
      <Applications />
      <Testimonials />
      <Contact />
    </>
  );
}
