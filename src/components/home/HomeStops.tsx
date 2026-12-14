import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown, Mail, MapPin, Navigation, Phone, SlidersHorizontal } from "lucide-react";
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
 */

const idx = (k: StopKey) => STOP_ORDER.indexOf(k);

/** Bölüm kabı: metin kartını config'teki tarafa yerleştirir. */
function Stop({
  stop,
  id,
  labelledBy,
  children,
  className = "",
  panel = true,
}: {
  stop: StopKey;
  id: string;
  labelledBy: string;
  children: ReactNode;
  className?: string;
  panel?: boolean;
}) {
  const side = home.layout[stop];
  const justify = side === "right" ? "lg:justify-end" : side === "center" ? "lg:justify-center" : "lg:justify-start";
  return (
    <section
      id={id}
      data-stop-index={idx(stop)}
      aria-labelledby={labelledBy}
      className={`relative z-10 flex min-h-[115svh] items-end py-24 sm:items-center lg:py-32 ${className}`}
    >
      <div className={`container-x flex justify-center ${justify}`}>
        {panel ? (
          <div className="stop-panel reveal w-full max-w-[560px] rounded-[28px] p-6 text-mist sm:p-9">{children}</div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function Eyebrow({ index, children }: { index: number; children: ReactNode }) {
  return (
    <p className="eyebrow text-cyan">
      <span className="font-normal text-white/40 tabular-nums">{String(index).padStart(2, "0")}</span>
      <span aria-hidden="true" className="h-px w-6 bg-cyan/50" />
      {children}
    </p>
  );
}

function Title({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mt-4 text-[28px] leading-[1.15] text-white sm:text-[36px]">
      {children}
    </h2>
  );
}

function Chips({ items, label }: { items: readonly string[]; label: string }) {
  return (
    <ul aria-label={label} className="mt-6 flex flex-wrap gap-2">
      {items.map((c) => (
        <li key={c} className="chip">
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
      aria-labelledby="hero-title"
      className="relative z-10 flex min-h-[100svh] items-end pt-28 pb-24 sm:items-center"
    >
      <div className="container-x">
        <div className="max-w-[640px]">
          <h1 id="hero-title" className="text-[44px] leading-[1.04] text-white sm:text-6xl lg:text-[72px]">
            {h.titleLead}
            <RotatingWords words={h.rotatingWords} />
          </h1>
          <p className="mt-6 max-w-[520px] text-lg leading-8 text-mist sm:text-xl">{h.text}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={h.primaryCta.href} className="btn-glow">
              {h.primaryCta.label}
            </Link>
            <Link href={h.secondaryCta.href} className="btn-ghost">
              {h.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
      <a
        href={`#${home.payment.id}`}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.2em] text-mist uppercase transition-colors hover:text-cyan sm:flex"
      >
        {h.scrollHint}
        <ChevronDown aria-hidden="true" className="size-4 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}

function Payment() {
  const p = home.payment;
  return (
    <Stop stop="payment" id={p.id} labelledBy="pay-title">
      <Eyebrow index={1}>{p.eyebrow}</Eyebrow>
      <Title id="pay-title">{p.title}</Title>
      <p className="mt-4 text-[17px] leading-7">{p.text}</p>
      <Chips items={p.capabilities} label="Desteklenen ödeme türleri" />
      <p className="mt-8 font-heading text-sm text-white/80">{p.paymentsLabel}</p>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {p.payments.map((m) => (
          <li key={m.name} className="grid h-12 place-items-center rounded-xl bg-white px-2">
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
      <Eyebrow index={2}>{p.eyebrow}</Eyebrow>
      <Title id="int-title">{p.title}</Title>
      <p className="mt-4 text-[17px] leading-7">{p.text}</p>
      <ul aria-label={p.brandsLabel} className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {p.brands.map((b) => (
          <li key={b.name} className="grid h-14 place-items-center rounded-xl bg-white px-3">
            <Image src={b.src} alt={b.name} width={b.w} height={b.h} sizes="120px" className="max-h-8 w-auto object-contain" />
          </li>
        ))}
      </ul>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-6">
        {p.specs.map((s) => (
          <div key={s.label}>
            <dt className="text-xs tracking-wide text-white/50 uppercase">{s.label}</dt>
            <dd className="mt-1 font-heading text-[15px] text-white">{s.value}</dd>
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
      <Eyebrow index={3}>{p.eyebrow}</Eyebrow>
      <Title id="tel-title">{p.title}</Title>
      <p className="mt-4 text-[17px] leading-7">{p.text}</p>
      <Chips items={p.capabilities} label="Telemetri yetenekleri" />
      {st.enabled && (
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="eyebrow text-white/60">{st.label}</p>
          <dl className="mt-4 grid grid-cols-3 gap-4">
            {st.items.map((s) => (
              <div key={s.label}>
                <dt className="text-xs leading-5 text-white/60">{s.label}</dt>
                <dd className="mt-1 font-heading text-[28px] leading-none font-medium text-white sm:text-[34px]">
                  <span className="text-gradient">{s.value}</span>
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
      <Eyebrow index={4}>{p.eyebrow}</Eyebrow>
      <Title id="stock-title">{p.title}</Title>
      <p className="mt-4 text-[17px] leading-7">{p.text}</p>
      <p className="mt-4 border-l-2 border-alert/70 pl-4 text-[15px] leading-6 text-white/75">{p.note}</p>
      <Chips items={p.capabilities} label="Stok takibi yetenekleri" />
    </Stop>
  );
}

function Reports() {
  const p = home.reports;
  return (
    <Stop stop="reports" id={p.id} labelledBy="rep-title">
      <Eyebrow index={5}>{p.eyebrow}</Eyebrow>
      <Title id="rep-title">
        {p.titleLead} <span className="text-gradient">{p.titleHighlight}</span>
      </Title>
      <p className="mt-4 text-[16px] leading-7">{p.text}</p>
      {/* Filtre çubuğu: paragraftaki filtrelemenin görsel özeti (dekoratif) */}
      <div aria-hidden="true" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 pr-1 font-heading text-sm text-white">
          <SlidersHorizontal className="size-4 text-cyan" />
          {p.filtersLabel}
        </span>
        {p.filters.map((f) => (
          <span key={f.label} className="chip gap-1.5">
            <Icon name={f.icon} className="size-3.5 text-sky" />
            {f.label}
          </span>
        ))}
      </div>
      <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
        {p.insights.map((it) => (
          <li key={it.title} className="flex items-start gap-3 py-3.5">
            <Icon name={it.icon} className="mt-0.5 size-5 shrink-0 text-cyan" />
            <span>
              <span className="block font-heading text-[15px] text-white">{it.title}</span>
              <span className="block text-sm leading-6">{it.text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={p.link.href}
          className="group inline-flex items-center gap-2 font-heading text-sm tracking-wide text-cyan uppercase hover:text-white"
        >
          {p.link.label}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <p className="text-xs text-white/45">{p.disclaimer}</p>
      </div>
    </Stop>
  );
}

function Platform() {
  const p = home.platform;
  return (
    <Stop stop="platform" id={p.id} labelledBy="plat-title" className="lg:min-h-[130svh]" panel={false}>
      <div className="w-full max-w-[680px]">
        <div className="stop-panel reveal rounded-[28px] p-6 text-mist sm:p-9">
          <Eyebrow index={6}>{p.eyebrow}</Eyebrow>
          <Title id="plat-title">{p.title}</Title>
          <p className="mt-4 text-[17px] leading-7">{p.text}</p>
          <ul aria-label="Modüller" className="mt-5 flex flex-wrap gap-2">
            {p.modules.map((m) => (
              <li key={m.key} className="chip gap-2">
                <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: m.color }} />
                {m.label}
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-heading text-lg text-white">{p.featuresTitle}</h3>
          <p className="mt-1 text-sm leading-6">{p.featuresText}</p>
          <ul className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f.title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cyan/10 text-cyan ring-1 ring-cyan/20">
                  <Icon name={f.icon} className="size-[18px]" strokeWidth={1.7} />
                </span>
                <span>
                  <span className="block font-heading text-[15px] text-white">{f.title}</span>
                  <span className="mt-0.5 block text-sm leading-6">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href={p.cta.href} className="btn-glow mt-8">
            {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </Stop>
  );
}

function Applications() {
  const p = home.applications;
  return (
    <Stop stop="applications" id={p.id} labelledBy="app-title">
      <Eyebrow index={7}>{p.eyebrow}</Eyebrow>
      <Title id="app-title">{p.title}</Title>
      <p className="mt-4 text-[17px] leading-7">{p.text}</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {p.items.map((a) => (
          <li key={a.title} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Icon name={a.icon} className="size-6 text-cyan" strokeWidth={1.6} />
            <h3 className="font-heading text-[14px] leading-snug text-white">{a.title}</h3>
          </li>
        ))}
      </ul>
      <Link href={p.cta.href} className="btn-glow mt-8">
        {p.cta.label}
      </Link>
    </Stop>
  );
}

function Testimonials() {
  const t = home.testimonials;
  if (!t.enabled) return null;
  return (
    // Ayrı bir 3D durağı yoktur; kamera iletişim durağına doğru ilerlerken görünür
    <section id={t.id} aria-labelledby="ref-title" className="relative z-10 py-24">
      <div className="container-x">
        <div className="stop-panel reveal rounded-[28px] p-6 text-mist sm:p-10">
          <p className="eyebrow text-cyan">{t.eyebrow}</p>
          <h2 id="ref-title" className="mt-4 text-[28px] text-white sm:text-[36px]">
            {t.title}
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {t.items.map((q) => (
              <li key={q.name}>
                <figure className="flex h-full flex-col rounded-2xl border border-white/10 p-6">
                  <p className="font-heading text-lg text-white">{q.highlight}</p>
                  <blockquote className="mt-3 flex-1 text-sm leading-6">{q.text}</blockquote>
                  <figcaption className="mt-5 text-sm">
                    <span className="block text-white">{q.name}</span>
                    {q.role}
                    {q.company && !q.company.includes("DOLDURULACAK") ? ` · ${q.company}` : ""}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const p = home.contact;
  return (
    <Stop stop="contact" id={p.id} labelledBy="contact-title" className="min-h-[120svh] !items-end" panel={false}>
      {/* Mobilde üstte 3D logoya yer bırakılır (masaüstünde logo zaten metnin üstündedir) */}
      <div className="reveal w-full pt-[24svh] text-center sm:pt-0">
        <p className="eyebrow justify-center text-cyan">{p.eyebrow}</p>
        <h2 id="contact-title" className="mx-auto mt-4 max-w-[640px] text-[32px] leading-[1.12] text-white sm:text-[46px]">
          {p.title}
        </h2>
        <p className="mx-auto mt-5 max-w-[540px] text-[17px] leading-7">{p.text}</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={p.primaryCta.href} className="btn-glow">
            {p.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            <WhatsAppIcon className="size-5" />
            {p.whatsappLabel}
          </a>
        </div>
        <address className="mx-auto mt-10 grid max-w-[640px] gap-3 text-left not-italic sm:grid-cols-2">
          <a
            href={site.phoneHref}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-cyan/50"
          >
            <Phone aria-hidden="true" className="size-5 shrink-0 text-cyan" />
            <span>
              <span className="block text-xs text-white/50">{p.labels.phone}</span>
              <span className="font-heading text-white">{site.phoneDisplay}</span>
            </span>
          </a>
          <a
            href={`mailto:${site.email}`}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-cyan/50"
          >
            <Mail aria-hidden="true" className="size-5 shrink-0 text-cyan" />
            <span>
              <span className="block text-xs text-white/50">{p.labels.email}</span>
              <span className="font-heading text-white">{site.email}</span>
            </span>
          </a>
          <a
            href={site.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-cyan/50 sm:col-span-2"
          >
            <MapPin aria-hidden="true" className="size-5 shrink-0 text-cyan" />
            <span className="flex-1">
              <span className="block text-xs text-white/50">{p.labels.address}</span>
              <span className="text-[15px] leading-6 text-white">{site.address}</span>
            </span>
            <span className="hidden items-center gap-1.5 text-xs tracking-wide text-cyan uppercase sm:inline-flex">
              <Navigation aria-hidden="true" className="size-3.5" />
              {p.labels.directions}
            </span>
          </a>
        </address>
      </div>
    </Stop>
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
