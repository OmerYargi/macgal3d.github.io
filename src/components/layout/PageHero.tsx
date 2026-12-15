import Link from "next/link";
import { site } from "@/content/site.config";

/**
 * İç sayfa başlığı + konum (breadcrumb). Ana sayfayla aynı dil: aydınlık zemin, sola dayalı büyük
 * başlık, ince alt çizgi. Açıklama varsa geniş ekranda başlığın sağında, taban çizgisine oturur.
 */
export function PageHero({ title, crumb, lead }: { title: string; crumb: string; lead?: string }) {
  return (
    <section className="border-b border-line pt-[calc(var(--header-h)+clamp(2.5rem,7vw,6.5rem))] pb-[clamp(2.5rem,5vw,5rem)]">
      <div className="container-x">
        <nav aria-label="Konum">
          <ol className="t-label flex flex-wrap gap-x-2.5 gap-y-1 text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-ink">
                Anasayfa
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {crumb}
            </li>
          </ol>
        </nav>
        <div className="mt-8 grid items-end gap-x-8 gap-y-6 lg:mt-10 lg:grid-cols-12">
          <h1 className="t-page lg:col-span-7">{title}</h1>
          {lead && <p className="t-lead max-w-[36rem] lg:col-span-5 lg:pb-[0.4em]">{lead}</p>}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Anasayfa", item: `${site.url}/` },
              { "@type": "ListItem", position: 2, name: title },
            ],
          }),
        }}
      />
    </section>
  );
}
