import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Rss } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { FeaturedPost, PostCard } from "@/components/blog/PostCard";
import { getAllPosts } from "@/lib/blog";
import { asset } from "@/lib/base-path";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog — Otomat İşletmeciliği, Ödeme ve Telemetri Rehberleri",
  description:
    "Otomat işletmecileri için telemetri, akıllı ödeme sistemleri, stok yönetimi ve saha operasyonu üzerine rehberler, ipuçları ve sektör içgörüleri.",
  alternates: {
    canonical: "/blog/",
    types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: "MOBVEND Blog" }] },
  },
};

export default async function BlogPage() {
  const posts = await getAllPosts();
  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero title="Blog" crumb="Blog" />

      <section className="section-y">
        <div className="container-x">
          <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="t-title">Otomat işletmeciliği üzerine rehberler</h2>
              <p className="t-lead mt-5 max-w-[40rem]">
                Telemetri, akıllı ödeme ve stok yönetimiyle sahadaki operasyonunuzu nasıl daha verimli hale
                getirebileceğinizi anlatıyoruz.
              </p>
            </div>
            <a
              href={asset("/blog/feed.xml")}
              className="inline-flex items-center gap-2 self-start text-sm font-medium text-ink transition-colors hover:text-primary lg:col-span-5 lg:self-end lg:justify-self-end"
            >
              <Rss aria-hidden="true" className="size-4" />
              RSS ile takip edin
            </a>
          </div>

          {featured ? (
            <div className="section-gap">
              <FeaturedPost post={featured} />
              {rest.length > 0 && (
                <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <PostCard key={p.slug} post={p} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="section-gap card flex flex-col items-start p-8 sm:p-12">
              <BookOpen aria-hidden="true" strokeWidth={1.5} className="size-8 text-primary" />
              <p className="t-heading mt-6 text-ink">Yazılarımız çok yakında burada</p>
              <p className="mt-3 max-w-md leading-7">
                O zamana kadar sorularınız için ekibimize doğrudan ulaşabilirsiniz.
              </p>
              <Link href="/#iletisim" className="btn-primary mt-8">
                İletişime Geçin <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "MOBVEND Blog",
            url: `${site.url}/blog/`,
            inLanguage: "tr-TR",
            publisher: { "@type": "Organization", name: site.name, url: site.url },
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: `${site.url}/blog/${p.slug}/`,
              datePublished: p.date.toISOString(),
            })),
          }),
        }}
      />
    </>
  );
}
