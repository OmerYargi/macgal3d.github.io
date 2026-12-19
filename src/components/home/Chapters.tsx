import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { home, site, type StopKey } from "@/content/site.config";
import { stopIndex } from "@/components/three/stops";
import { Icon } from "@/components/ui/Icon";
import { RotatingWords } from "@/components/ui/RotatingWords";
import { WhatsAppIcon } from "@/components/layout/icons";
import { Split, splitLength } from "./Split";
import { StageDetails } from "./StageDetails";
import { WalletSteps, WalletVenues } from "./WalletStage";

/*
 * Yolculuğun bölümleri — metin katmanı (sunucuda render edilir; SEO ve erişilebilirlik için gerçek HTML).
 *
 * Sahne modunda (WebGL var) her bölüm uzun bir kaydırma payıdır; metni ekranın sol altında SABİT durur
 * ve yalnızca kamera o durağa vardığında görünür: başlık + tek cümle + kısa etiketler. Ek bilgiler
 * (logolar, teknik değerler, rakamlar) sağ alttaki küçük sütundadır (telefonda "Ayrıntılar" ile açılır).
 * Akış modunda (WebGL yok / JS yok) aynı bölümler alt alta, düz zeminde okunur.
 * Görünüm kuralları: src/app/globals.css → "SİNEMA".
 */

const pad = (n: number) => String(n).padStart(2, "0");
const ui = home.ui;

function Chapter({
  stop,
  id,
  labelledBy,
  children,
  aside,
}: {
  stop: StopKey;
  id: string;
  labelledBy: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const index = stopIndex(stop);
  return (
    // data-active: ilk bölüm sunucudan etkin gelir; sonrasını StageController yönetir
    <section id={id} data-chapter={index} data-active={index === 0 ? "" : undefined} aria-labelledby={labelledBy} className="chapter">
      <div className="stage">
        <div className="stage-main">{children}</div>
        {aside && (
          <StageDetails label={ui.details} closeLabel={ui.close} title={home.stopNames[stop]}>
            {aside}
          </StageDetails>
        )}
      </div>
    </section>
  );
}

/** Üst satır: bölüm numarası — çizgi — modül adı */
function Meta({ stop, children }: { stop: StopKey; children: ReactNode }) {
  return (
    <p className="stage-meta rv">
      <span className="stage-num">{pad(stopIndex(stop) + 1)}</span>
      <span aria-hidden="true" className="stage-rule" />
      <span>{children}</span>
    </p>
  );
}

function Title({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="stage-title" aria-label={children}>
      <span aria-hidden="true">
        <Split text={children} />
      </span>
    </h2>
  );
}

const Line = ({ children }: { children: ReactNode }) => <p className="stage-line rv">{children}</p>;

function Tags({ items, label }: { items: readonly string[]; label?: string }) {
  return (
    <ul className="stage-tags rv" aria-label={label}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

/** Birincil eylem (dolu) / ikincil eylem (çizgili). "#..." adresleri panel açar ya da bölüme kaydırır. */
function Cta({ href, children, ghost = false }: { href: string; children: ReactNode; ghost?: boolean }) {
  return (
    <a href={href} className={ghost ? "cine-btn cine-btn-ghost" : "cine-btn cine-btn-primary"}>
      {children}
    </a>
  );
}

const AsideLabel = ({ children }: { children: ReactNode }) => <p className="aside-label">{children}</p>;

/* ------------------------------------------------------------------ 0 — Giriş */
function Hero() {
  const p = home.hero;
  return (
    <Chapter stop="hero" id={p.id} labelledBy="hero-title">
      <Meta stop="hero">{home.stopNames.hero}</Meta>
      <h1 id="hero-title" className="stage-title stage-title-hero" aria-label={`${p.titleLead} ${p.rotatingWords.join(", ")}`}>
        <span aria-hidden="true">
          <Split text={p.titleLead} />
        </span>
        <span aria-hidden="true" className="stage-rotate rv">
          <RotatingWords words={p.rotatingWords} />
        </span>
      </h1>
      <Line>{p.text}</Line>
      <div className="stage-actions rv">
        <Cta href={p.primaryCta.href}>
          {p.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
        </Cta>
        <Cta href={p.secondaryCta.href} ghost>
          {p.secondaryCta.label}
        </Cta>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 1 — Ödeme */
function Payment() {
  const p = home.payment;
  return (
    <Chapter
      stop="payment"
      id={p.id}
      labelledBy="pay-title"
      aside={
        <>
          <AsideLabel>{p.paymentsLabel}</AsideLabel>
          <ul className="aside-logos aside-logos-6">
            {p.payments.map((m) => (
              <li key={m.name}>
                <Image src={m.src} alt={m.name} width={100} height={78} sizes="56px" />
              </li>
            ))}
          </ul>
        </>
      }
    >
      <Meta stop="payment">{p.eyebrow}</Meta>
      <Title id="pay-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <Tags items={p.capabilities} />
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 2 — Personel Kart */
function Wallet() {
  const p = home.wallet;
  return (
    <Chapter
      stop="wallet"
      id={p.id}
      labelledBy="wallet-title"
      aside={
        <>
          <AsideLabel>{p.stepsLabel}</AsideLabel>
          <WalletSteps />
        </>
      }
    >
      <Meta stop="wallet">{p.eyebrow}</Meta>
      <Title id="wallet-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <WalletVenues />
      <div className="stage-actions rv">
        <Cta href={p.cta.href}>
          {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
        </Cta>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 3 — Entegrasyon */
function Integration() {
  const p = home.integration;
  return (
    <Chapter
      stop="integration"
      id={p.id}
      labelledBy="int-title"
      aside={
        <>
          <dl className="aside-rows">
            {p.specs.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <AsideLabel>{p.brandsLabel}</AsideLabel>
          <ul className="aside-logos aside-logos-brands">
            {p.brands.map((b) => (
              <li key={b.name}>
                <Image src={b.src} alt={b.name} width={b.w} height={b.h} sizes="120px" />
              </li>
            ))}
          </ul>
        </>
      }
    >
      <Meta stop="integration">{p.eyebrow}</Meta>
      <Title id="int-title">{p.title}</Title>
      <Line>{p.text}</Line>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 4 — Telemetri */
function Telemetry() {
  const p = home.telemetry;
  const st = home.stats;
  return (
    <Chapter
      stop="telemetry"
      id={p.id}
      labelledBy="tel-title"
      aside={
        st.enabled ? (
          <>
            <AsideLabel>{st.label}</AsideLabel>
            <dl className="aside-stats">
              {st.items.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd className="aside-stat-value">{s.value}</dd>
                  <dd className="aside-stat-text">{s.text}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : undefined
      }
    >
      <Meta stop="telemetry">{p.eyebrow}</Meta>
      <Title id="tel-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <Tags items={p.capabilities} />
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 5 — Stok */
function Stock() {
  const p = home.stock;
  return (
    <Chapter stop="stock" id={p.id} labelledBy="stock-title" aside={<p className="aside-note">{p.note}</p>}>
      <Meta stop="stock">{p.eyebrow}</Meta>
      <Title id="stock-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <Tags items={p.capabilities} />
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 6 — Raporlama */
function Reports() {
  const p = home.reports;
  const full = `${p.titleLead} ${p.titleHighlight}`;
  return (
    <Chapter
      stop="reports"
      id={p.id}
      labelledBy="rep-title"
      aside={
        <>
          <ul className="aside-list">
            {p.insights.map((it) => (
              <li key={it.title}>
                <Icon name={it.icon} strokeWidth={1.5} className="aside-icon" />
                <span>
                  <strong>{it.title}</strong>
                  {it.text}
                </span>
              </li>
            ))}
          </ul>
          <p className="aside-fine">{p.disclaimer}</p>
        </>
      }
    >
      <Meta stop="reports">{p.eyebrow}</Meta>
      <h2 id="rep-title" className="stage-title" aria-label={full}>
        <span aria-hidden="true">
          <Split text={p.titleLead} />{" "}
          <span className="text-primary">
            <Split text={p.titleHighlight} offset={splitLength(p.titleLead)} />
          </span>
        </span>
      </h2>
      <Line>{p.text}</Line>
      <Tags items={p.filters.map((f) => f.label)} label={p.filtersLabel} />
      <div className="stage-actions rv">
        <a href={p.link.href} className="cine-link">
          {p.link.label} <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 7 — Platform */
function Platform() {
  const p = home.platform;
  return (
    <Chapter
      stop="platform"
      id={p.id}
      labelledBy="plat-title"
      aside={
        <ol className="aside-modules">
          {p.modules.map((m, i) => (
            <li key={m.key}>
              <span className="aside-module-num">{pad(i + 1)}</span>
              <span aria-hidden="true" className="aside-dot" style={{ backgroundColor: m.color }} />
              {m.label}
            </li>
          ))}
        </ol>
      }
    >
      <Meta stop="platform">{p.eyebrow}</Meta>
      <Title id="plat-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <div className="stage-actions rv">
        <Cta href={p.cta.href}>
          {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
        </Cta>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 8 — Uygulama alanları */
function Applications() {
  const p = home.applications;
  return (
    <Chapter
      stop="applications"
      id={p.id}
      labelledBy="app-title"
      aside={
        <ul className="aside-list aside-list-tight">
          {p.items.map((it) => (
            <li key={it.title}>
              <Icon name={it.icon} strokeWidth={1.5} className="aside-icon" />
              <span>{it.title}</span>
            </li>
          ))}
        </ul>
      }
    >
      <Meta stop="applications">{p.eyebrow}</Meta>
      <Title id="app-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <div className="stage-actions rv">
        <Cta href={p.cta.href}>
          {p.cta.label} <ArrowRight aria-hidden="true" className="size-4" />
        </Cta>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ 9 — İletişim */
function Contact() {
  const p = home.contact;
  return (
    <Chapter
      stop="contact"
      id={p.id}
      labelledBy="contact-title"
      aside={
        <address className="aside-contact">
          <dl className="aside-rows">
            <div>
              <dt>{p.labels.phone}</dt>
              <dd>
                <a href={site.phoneHref}>{site.phoneDisplay}</a>
              </dd>
            </div>
            <div>
              <dt>{p.labels.email}</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
          </dl>
          <AsideLabel>{p.labels.address}</AsideLabel>
          <p className="aside-note">{site.address}</p>
          <a href={site.directionsUrl} target="_blank" rel="noopener noreferrer" className="cine-link mt-4">
            {p.labels.directions} <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </address>
      }
    >
      {/* 3D "M"nin altındaki logo yazısı: yeri ve görünürlüğü sahneden gelir (three/parts/mark-word.ts) */}
      <Image src={p.wordmark.src} alt="" width={p.wordmark.width} height={p.wordmark.height} loading="eager" data-mark-word className="mark-word" />
      <Meta stop="contact">{p.eyebrow}</Meta>
      <Title id="contact-title">{p.title}</Title>
      <Line>{p.text}</Line>
      <div className="stage-actions rv">
        <Cta href={p.primaryCta.href}>
          {p.primaryCta.label} <ArrowRight aria-hidden="true" className="size-4" />
        </Cta>
        <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="cine-btn cine-btn-ghost">
          <WhatsAppIcon className="size-[1.125rem]" />
          {p.whatsappLabel}
        </a>
      </div>
    </Chapter>
  );
}

/* ------------------------------------------------------------------ dışa aktarım */
export function Chapters() {
  return (
    <>
      <Hero />
      <Payment />
      <Wallet />
      <Integration />
      <Telemetry />
      <Stock />
      <Reports />
      <Platform />
      <Applications />
      <Contact />
    </>
  );
}
