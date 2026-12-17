import Image from "next/image";
import Link from "next/link";
import { home, nav, panels, site, type StopKey } from "@/content/site.config";
import { STOP_ORDER } from "@/components/three/stops";
import { WhatsAppIcon } from "@/components/layout/icons";
import { CookieSettingsLink } from "@/components/layout/CookieConsent";
import { MenuButton } from "./Overlays";

/*
 * Ana sayfanın sabit çerçevesi (ekranın kenarlarında, sahnenin üstünde; bkz. K22):
 *   sol üst: logo · üst orta: sayaç (03 / 10 + bölüm adı) · sağ üst: sayfalar + telefon
 *   sağ kenar: ilerleme çizgisi ve bölüm işaretleri · alt orta: "kaydırın" işareti (yalnızca girişte)
 * Sayaç, işaretler ve çizgi StageController tarafından güncellenir (data-counter-*, data-tick, data-rail-fill).
 */

const pad = (n: number) => String(n).padStart(2, "0");
const ui = home.ui;

/** Durak id'leri — bölümlerle aynı sırada */
export const CHAPTER_IDS: Record<StopKey, string> = {
  hero: home.hero.id,
  payment: home.payment.id,
  wallet: home.wallet.id,
  integration: home.integration.id,
  telemetry: home.telemetry.id,
  stock: home.stock.id,
  reports: home.reports.id,
  platform: home.platform.id,
  applications: home.applications.id,
  contact: home.contact.id,
};

/** Üst menüdeki sayfalar: "/#x" → aynı sayfadaki panel (düz çapa), diğerleri gerçek sayfa (Blog) */
const pages = nav.filter((n) => n.href !== "/");

function PageLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return href.startsWith("/#") ? (
    <a href={href.slice(1)} className={className}>
      {label}
    </a>
  ) : (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export function Chrome() {
  return (
    <>
      <header className="cine-top" data-inert-on-overlay="">
        <a href={`#${home.hero.id}`} className="cine-logo" aria-label={ui.homeLink}>
          <Image src="/images/logo-light.svg" alt="MOBVEND" width={210} height={32} preload className="h-[1.375rem] w-auto" />
        </a>

        <p className="cine-counter" aria-hidden="true">
          <span data-counter-num="">{pad(1)}</span>
          <span className="cine-counter-sep">/</span>
          <span>{pad(STOP_ORDER.length)}</span>
          <span className="cine-counter-name" data-counter-name="">
            {home.stopNames[STOP_ORDER[0]]}
          </span>
        </p>

        <nav aria-label={ui.mainNav} className="cine-nav">
          {pages.map((p) => (
            <PageLink key={p.href} href={p.href} label={p.label} />
          ))}
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="cine-pill" aria-label={`${ui.whatsapp}: ${site.phoneDisplay}`}>
            <WhatsAppIcon className="size-[0.9375rem]" />
            {site.phoneDisplay}
          </a>
        </nav>

        <div className="cine-top-actions">
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="cine-icon-btn" aria-label={`${ui.whatsapp}: ${site.phoneDisplay}`}>
            <WhatsAppIcon className="size-[1.125rem]" />
          </a>
          <MenuButton label={ui.menu} />
        </div>
      </header>

      <nav aria-label={ui.chaptersNav} className="cine-rail" data-inert-on-overlay="">
        <span aria-hidden="true" className="cine-rail-track">
          <span data-rail-fill="" className="cine-rail-fill" />
        </span>
        <ol>
          {STOP_ORDER.map((key, i) => (
            <li key={key}>
              <a href={`#${CHAPTER_IDS[key]}`} data-tick="" aria-current={i === 0 ? "step" : undefined}>
                <span className="cine-tick-label">
                  <span>{pad(i + 1)}</span>
                  {home.stopNames[key]}
                </span>
                <span aria-hidden="true" className="cine-tick-mark" />
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <a href={home.hero.secondaryCta.href} className="cine-cue" data-inert-on-overlay="">
        {home.hero.scrollHint}
        <span aria-hidden="true" className="cine-cue-line" />
      </a>
    </>
  );
}

/** Tam ekran menünün içeriği (telefon): bölümler + sayfalar + iletişim */
export function MenuContent() {
  return (
    <div className="cine-menu-grid">
      <div>
        <p className="aside-label">{ui.pages}</p>
        <ul className="cine-menu-pages">
          {pages.map((p) => (
            <li key={p.href}>
              <PageLink href={p.href} label={p.label} />
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="aside-label">{ui.chapters}</p>
        <ol className="cine-menu-chapters">
          {STOP_ORDER.map((key, i) => (
            <li key={key}>
              <a href={`#${CHAPTER_IDS[key]}`}>
                <span>{pad(i + 1)}</span>
                {home.stopNames[key]}
              </a>
            </li>
          ))}
        </ol>
      </div>
      <address className="cine-menu-contact">
        <a href={site.phoneHref}>{site.phoneDisplay}</a>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">
          {home.contact.whatsappLabel}
        </a>
      </address>
    </div>
  );
}

/** Sayfa sonu: yolculuk bittikten sonra sahnenin üstüne perde gibi çıkar. */
export function HomeFooter() {
  const f = home.footer;
  const link = (key: string) => {
    if (key === "blog") return { href: "/blog/", label: f.blogLabel };
    const p = panels[key as keyof typeof panels];
    return { href: `/#${p.id}`, label: p.label };
  };
  return (
    <footer className="cine-footer" data-inert-on-overlay="">
      <div className="cine-footer-inner">
        <div className="cine-footer-lead">
          <Image src="/images/logo-light.svg" alt="MOBVEND" width={210} height={32} className="h-6 w-auto" />
          <p className="cine-footer-tagline">{site.tagline}</p>
        </div>

        {f.columns.map((col) => (
          <div key={col.title}>
            <h2 className="aside-label">{col.title}</h2>
            <ul className="cine-footer-links">
              {col.links.map((key) => {
                const l = link(key);
                return (
                  <li key={key}>
                    <PageLink href={l.href} label={l.label} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="aside-label">{f.contactTitle}</h2>
          <address className="cine-footer-links not-italic">
            <p>
              <a href={site.phoneHref} className="font-mono">
                {site.phoneDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="font-mono">
                {site.email}
              </a>
            </p>
            <p className="cine-footer-address">{site.address}</p>
          </address>
        </div>
      </div>

      <div className="cine-footer-base">
        <p>
          MOBVEND © {new Date().getFullYear()} · {site.company} {f.rights}
        </p>
        <CookieSettingsLink className="cine-footer-cookie" />
        <a href={`#${home.hero.id}`} className="cine-backtop">
          {ui.backToTop} <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
