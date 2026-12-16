import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, ListTree, RefreshCw, UserRound } from "lucide-react";
import { CategoryBadge, PostCard } from "@/components/blog/PostCard";
import { LinkedInIcon, WhatsAppIcon, XIcon } from "@/components/layout/icons";
import { formatDate, getAllPosts, getPost, getRelatedPosts, type PostMeta } from "@/lib/blog";
import { site } from "@/lib/site";

// Yalnızca build sırasında üretilen yazılar var; bilinmeyen adres → 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}/`;
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: post.author }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "tr_TR",
      siteName: site.name,
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date.toISOString(),
      modifiedTime: (post.updated ?? post.date).toISOString(),
      authors: [post.author],
      section: post.category,
      images: [{ url: post.cover, alt: post.coverAlt }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [post.cover] },
  };
}

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const { Content } = post;
  const url = `${site.url}/blog/${post.slug}/`;
  const showToc = post.headings.length >= 3;

  return (
    <>
      {/* okuma ilerleme çubuğu (globals.css → .scroll-progress) */}
      <div
        aria-hidden="true"
        className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5 origin-left bg-primary"
      />

      <header className="pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5.5rem))]">
        <div className="container-x">
          <nav aria-label="Konum">
            <ol className="t-label flex flex-wrap gap-x-2.5 gap-y-1 text-muted">
              <li>
                <Link href="/" className="transition-colors hover:text-ink">
                  Anasayfa
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog/" className="transition-colors hover:text-ink">
                  Blog
                </Link>
              </li>
            </ol>
          </nav>

          {/* Başlık solda, kapak görseli sağda (görsel kendi çözünürlüğünü aşmaz) */}
          <div className="mt-8 grid gap-x-8 gap-y-10 lg:mt-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <CategoryBadge>{post.category}</CategoryBadge>
              <h1 className="t-title mt-4">{post.title}</h1>
              <p className="t-lead mt-6 max-w-[42rem]">{post.description}</p>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 font-mono text-xs text-muted">
                <li className="inline-flex items-center gap-1.5">
                  <UserRound aria-hidden="true" className="size-3.5" />
                  {post.author}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="size-3.5" />
                  <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
                </li>
                {post.updated && (
                  <li className="inline-flex items-center gap-1.5">
                    <RefreshCw aria-hidden="true" className="size-3.5" />
                    Güncellendi: <time dateTime={post.updated.toISOString()}>{formatDate(post.updated)}</time>
                  </li>
                )}
                <li className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="size-3.5" />
                  {post.readingMinutes} dk okuma
                </li>
              </ul>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-media bg-sunken lg:col-span-5">
              <Image
                src={post.cover}
                alt={post.coverAlt}
                fill
                preload
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="container-x pt-[clamp(3rem,6vw,6rem)] pb-[clamp(4rem,9vw,8.5rem)]">
        <div className="grid gap-x-8 gap-y-12 border-t border-line pt-[clamp(2.5rem,5vw,4.5rem)] lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            {showToc && (
              <details className="mb-10 rounded-card border border-line bg-surface lg:hidden">
                <summary className="flex items-center gap-2 px-5 py-4 font-medium text-ink">
                  <ListTree aria-hidden="true" className="size-5 text-primary" />
                  İçindekiler
                </summary>
                <TocList post={post} className="px-5 pb-5" />
              </details>
            )}

            <article className="prose-blog max-w-[72ch]">
              <Content />
            </article>

            <div className="mt-14 flex max-w-[72ch] flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
              <Link
                href="/blog/"
                className="inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-primary"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Tüm yazılar
              </Link>
              <Share url={url} title={post.title} />
            </div>
          </div>

          <aside className="hidden lg:col-span-3 lg:col-start-10 lg:block">
            <div className="sticky top-28 space-y-8">
              {showToc && (
                <nav aria-label="İçindekiler">
                  <p className="t-label text-muted">İçindekiler</p>
                  <TocList post={post} className="mt-4 border-l border-line pl-4" />
                </nav>
              )}
              <div className="rounded-card bg-ink p-6 text-white/75">
                <p className="t-sub text-white">Otomatlarınızı tek panelden yönetin</p>
                <p className="mt-2 text-sm leading-6">Telemetri, ödeme ve stok takibi için ekibimizle görüşün.</p>
                <Link href="/#iletisim" className="btn-on-dark mt-5 w-full">
                  Bize Ulaşın
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Yazı sonu çağrısı */}
        <div className="mt-[clamp(3.5rem,7vw,6rem)] grid gap-x-8 gap-y-8 border-y border-line-strong py-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="t-title text-ink">Otomatlarınızı uzaktan, kazancınızı yakından takip edin</p>
            <p className="mt-4 max-w-[36rem] leading-7">
              MOBVEND akıllı ödeme terminali ve telemetri platformunun işletmenize nasıl uyacağını birlikte
              değerlendirelim.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link href="/#iletisim" className="btn-primary">
              İletişime Geçin <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/#cozumler" className="btn-secondary">
              Çözümleri İnceleyin
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="pb-[clamp(4rem,9vw,8.5rem)]">
          <div className="container-x">
            <h2 id="related" className="t-title">
              Diğer yazılar
            </h2>
            <div className="section-gap grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} headingLevel="h3" />
              ))}
            </div>
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.description,
              image: `${site.url}${post.cover}`,
              datePublished: post.date.toISOString(),
              dateModified: (post.updated ?? post.date).toISOString(),
              inLanguage: "tr-TR",
              articleSection: post.category,
              mainEntityOfPage: url,
              url,
              author:
                post.author === "MOBVEND Ekibi"
                  ? { "@type": "Organization", name: site.name, url: site.url }
                  : { "@type": "Person", name: post.author },
              publisher: {
                "@type": "Organization",
                name: site.name,
                logo: { "@type": "ImageObject", url: `${site.url}/images/logo.png` },
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Anasayfa", item: `${site.url}/` },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog/` },
                { "@type": "ListItem", position: 3, name: post.title },
              ],
            },
          ]),
        }}
      />
    </>
  );
}

function TocList({ post, className = "" }: { post: PostMeta; className?: string }) {
  return (
    <ol className={`space-y-2.5 text-[0.9375rem] leading-6 ${className}`}>
      {post.headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="transition-colors hover:text-ink">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

function Share({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "LinkedIn'de paylaş", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: LinkedInIcon },
    { label: "X'te paylaş", href: `https://x.com/intent/post?url=${u}&text=${t}`, Icon: XIcon },
    { label: "WhatsApp'ta paylaş", href: `https://wa.me/?text=${t}%20${u}`, Icon: WhatsAppIcon },
  ];
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">Paylaş:</span>
      {links.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="grid size-10 place-items-center rounded-btn border border-line-strong text-ink transition-colors hover:border-ink"
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
