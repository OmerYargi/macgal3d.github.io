import Link from "next/link";
import { site } from "@/content/site.config";
import { MobvendMark } from "@/components/ui/MobvendMark";

/**
 * İç sayfa başlığı + konum (breadcrumb). Ana sayfadaki 3D gece dünyasıyla aynı dili konuşur:
 * gece laciverti zemin, logo gradyanından ışık lekeleri ve büyük, soluk M işareti.
 */
export function PageHero({ title, crumb, lead }: { title: string; crumb: string; lead?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-night pt-[132px] pb-20 text-white sm:pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-[8%] size-[28rem] rounded-full bg-blue/25 blur-[110px]" />
        <div className="absolute -right-24 bottom-[-40%] size-[30rem] rounded-full bg-cyan/12 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_40%,black,transparent)] [background-size:22px_22px]" />
        <MobvendMark idPrefix="hero-mark" className="absolute top-1/2 right-[-6%] w-[46rem] max-w-none -translate-y-1/2 opacity-[0.07]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky/60 to-transparent" />
      </div>
      <div className="container-x relative text-center">
        <h1 className="text-[42px] leading-tight text-white sm:text-5xl lg:text-[56px]">{title}</h1>
        {lead && <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-mist">{lead}</p>}
        <nav aria-label="Konum" className="mt-6">
          <ol className="flex justify-center gap-2 font-heading text-sm font-medium tracking-wide text-mist uppercase">
            <li>
              <Link href="/" className="transition-colors hover:text-cyan">
                Anasayfa
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-white">
              {crumb}
            </li>
          </ol>
        </nav>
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
