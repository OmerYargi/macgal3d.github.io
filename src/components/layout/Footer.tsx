import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site.config";
import { CookieSettingsLink } from "./CookieConsent";

const columns = [
  {
    title: "MOBVEND",
    links: [
      { label: "Çözümler", href: "/cozumler/" },
      { label: "Hakkımızda", href: "/hakkimizda/" },
      { label: "Sıkça Sorulan Sorular", href: "/sss/" },
      { label: "Blog", href: "/blog/" },
    ],
  },
  {
    title: "Kurumsal",
    links: [
      { label: "İletişim", href: "/iletisim/" },
      { label: "Gizlilik Politikası", href: "/gizlilik-politikasi/" },
      { label: "Çerez Politikası", href: "/cerez-politikasi/" },
    ],
  },
];

/**
 * Sayfa altlığı: sitenin tek koyu (mürekkep) yüzeyi. Süs yok; ince çizgiler ve tek sütun ızgarası.
 * z-10: ana sayfada sabit 3D tuvalin üstünde kalır.
 */
export function Footer() {
  return (
    <footer className="relative z-10 bg-ink text-mist">
      <div className="container-x grid gap-x-8 gap-y-14 pt-20 pb-16 md:grid-cols-12 lg:pt-28 lg:pb-20">
        <div className="md:col-span-12 lg:col-span-5">
          <Image src="/images/logo-light.svg" alt="MOBVEND" width={210} height={32} className="h-7 w-auto" />
          <p className="t-heading mt-8 max-w-[18ch] text-white">{site.tagline}</p>
        </div>

        {columns.map((col) => (
          <div key={col.title} className="md:col-span-3 lg:col-span-2">
            <h2 className="t-label text-mist">{col.title}</h2>
            <ul className="mt-5 space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/85 transition-colors hover:text-white hover:underline hover:underline-offset-4">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="md:col-span-6 lg:col-span-3">
          <h2 className="t-label text-mist">Bize Ulaşın</h2>
          <address className="mt-5 space-y-3 not-italic">
            <p>
              <a href={site.phoneHref} className="font-mono text-white/85 transition-colors hover:text-white">
                {site.phoneDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="font-mono text-white/85 transition-colors hover:text-white">
                {site.email}
              </a>
            </p>
            <p className="max-w-[26rem] leading-7">{site.address}</p>
          </address>
        </div>
      </div>

      <div className="border-t border-line-dark">
        <div className="container-x flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            MOBVEND © {new Date().getFullYear()} · {site.company} Tüm hakları saklıdır
          </p>
          <CookieSettingsLink className="text-left text-white/85 underline underline-offset-4 transition-colors hover:text-white" />
        </div>
      </div>
    </footer>
  );
}
