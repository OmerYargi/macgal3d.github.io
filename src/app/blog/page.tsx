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

      <section className="py-24 lg:py-32">
        <div className="container-x">
          <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-3xl leading-tight sm:text-4xl">Otomat işletmeciliği üzerine rehberler</h2>
              <p className="mt-4 text-lg leading-8">
                Telemetri, akıllı ödeme ve stok yönetimiyle sahadaki operasyonunuzu nasıl daha verimli hale
                getirebileceğinizi anlatıyoruz.
              </p>
            </div>
            <a
              href={asset("/blog/feed.xml")}
              className="inline-flex shrink-0 items-center gap-2 self-start text-sm font-medium text-heading transition-colors hover:text-primary sm:self-auto"
            >
              <Rss aria-hidden="true" className="size-4 text-primary" />
              RSS ile takip edin
            </a>
          </div>

          {featured ? (
            <>
              <FeaturedPost post={featured} />
              {rest.length > 0 && (
                <div className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <PostCard key={p.slug} post={p} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="card flex flex-col items-center px-6 py-20 text-center">
              <BookOpen aria-hidden="true" strokeWidth={1.5} className="size-12 text-accent" />
              <p className="mt-6 font-heading text-2xl text-heading">Yazılarımız çok yakında burada</p>
              <p className="mt-3 max-w-md leading-7">
                O zamana kadar sorularınız için ekibimize doğrudan ulaşabilirsiniz.
              </p>
              <Link href="/iletisim/" className="btn-primary mt-8">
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
