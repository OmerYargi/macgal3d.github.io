import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site.config";
import { CookieSettingsLink } from "./CookieConsent";
import { FooterWordmark } from "./FooterWordmark";

const columns = [
  {
    title: "Kurumsal",
    links: [
      { label: "Çerez Politikası", href: "/cerez-politikasi/" },
      { label: "Gizlilik Politikası", href: "/gizlilik-politikasi/" },
      { label: "İletişim", href: "/iletisim/" },
    ],
  },
  {
    title: "MOBVEND",
    links: [
      { label: "Çözümler", href: "/cozumler/" },
      { label: "Hakkımızda", href: "/hakkimizda/" },
      { label: "Sıkça Sorulan Sorular", href: "/sss/" },
      { label: "Blog", href: "/blog/" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-night text-mist">
      <FooterBackground />

      <div className="container-x grid gap-12 pt-24 pb-20 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.5fr]">
        <div>
          <Image src="/images/logo-light.svg" alt="MOBVEND" width={210} height={32} />
          <p className="mt-6 max-w-xs leading-7">{site.tagline}</p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="mb-6 text-xl text-white">{col.title}</h2>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-cyan">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="mb-6 text-xl text-white">Bize Ulaşın</h2>
          <dl className="space-y-3 leading-7">
            <div>
              <dt className="inline font-medium text-white">Adres: </dt>
              <dd className="inline">{site.address}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-white">Telefon: </dt>
              <dd className="inline">
                <a href={site.phoneHref} className="hover:text-cyan">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="inline font-medium text-white">E-posta: </dt>
              <dd className="inline">
                <a href={`mailto:${site.email}`} className="hover:text-cyan">
                  {site.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            MOBVEND © {new Date().getFullYear()} | {site.company} Tüm hakları saklıdır
          </p>
          <CookieSettingsLink className="text-left hover:text-cyan" />
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}

/**
 * Dekoratif footer zemini — tamamen CSS/SVG, ek dosya yok.
 * Katmanlar: derin lacivert → marka ışık lekeleri → kenarlara doğru kaybolan nokta ızgarası
 * → üstte marka geçişli çizgi. (Dev "MOBVEND" filigranı ayrı: <FooterWordmark />)
 */
function FooterBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {/* ışık lekeleri */}
      <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-blue/20 blur-[120px]" />
      <div className="absolute top-1/3 left-1/2 size-[26rem] -translate-x-1/2 rounded-full bg-sky/10 blur-[120px]" />
      <div className="absolute -right-32 -bottom-48 size-[34rem] rounded-full bg-cyan/10 blur-[120px]" />

      {/* nokta ızgarası — ortada belirgin, kenarlara doğru kaybolur */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.09)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)] [background-size:22px_22px]" />

      {/* üst kenar: marka geçişli ince çizgi + altında hafif parıltı */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky to-transparent" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/80 to-transparent [mask-image:linear-gradient(90deg,transparent_45%,black_65%,transparent)]" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-sky/10 to-transparent" />

    </div>
  );
}
