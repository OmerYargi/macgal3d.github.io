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
        className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-gradient-to-r from-blue via-accent to-primary"
      />

      <header className="relative overflow-hidden bg-soft pt-[125px] pb-36 lg:pb-48">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_80%_at_10%_0%,#dbeafe_0%,transparent_70%),radial-gradient(45%_90%_at_80%_100%,#d9d3ff_0%,transparent_70%)]"
        />
        <div className="container-x relative">
          <div className="mx-auto max-w-3xl text-center">
            <nav aria-label="Konum">
              <ol className="flex flex-wrap justify-center gap-2 font-heading text-sm font-medium text-body uppercase">
                <li>
                  <Link href="/" className="hover:text-primary">
                    Anasayfa
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/blog/" className="hover:text-primary">
                    Blog
                  </Link>
                </li>
              </ol>
            </nav>
            <CategoryBadge className="mt-8">{post.category}</CategoryBadge>
            <h1 className="mt-5 text-[32px] leading-[1.15] sm:text-[44px] lg:text-[50px]">{post.title}</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8">{post.description}</p>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              <li className="inline-flex items-center gap-1.5">
                <UserRound aria-hidden="true" className="size-4" />
                {post.author}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CalendarDays aria-hidden="true" className="size-4" />
                <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
              </li>
              {post.updated && (
                <li className="inline-flex items-center gap-1.5">
                  <RefreshCw aria-hidden="true" className="size-4" />
                  Güncellendi: <time dateTime={post.updated.toISOString()}>{formatDate(post.updated)}</time>
                </li>
              )}
              <li className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-4" />
                {post.readingMinutes} dk okuma
              </li>
            </ul>
          </div>
        </div>
      </header>

      <div className="container-x relative -mt-28 lg:-mt-36">
        <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-[24px] bg-soft shadow-card">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            preload
            sizes="(min-width: 1080px) 1024px, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="container-x py-16 lg:py-24">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
          <div className="min-w-0">
            {showToc && (
              <details className="mb-10 rounded-2xl border border-line bg-soft lg:hidden">
                <summary className="flex cursor-pointer items-center gap-2 px-5 py-4 font-heading font-medium text-heading">
                  <ListTree aria-hidden="true" className="size-5 text-accent" />
                  İçindekiler
                </summary>
                <TocList post={post} className="px-5 pb-5" />
              </details>
            )}

            <article className="prose-blog">
              <Content />
            </article>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
              <Link
                href="/blog/"
                className="inline-flex items-center gap-2 font-heading text-sm font-medium tracking-wide text-navy uppercase transition-colors hover:text-primary"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Tüm yazılar
              </Link>
              <Share url={url} title={post.title} />
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-8">
              {showToc && (
                <nav aria-label="İçindekiler">
                  <p className="flex items-center gap-2 font-heading font-medium text-heading">
                    <ListTree aria-hidden="true" className="size-5 text-accent" />
                    İçindekiler
                  </p>
                  <TocList post={post} className="mt-4 border-l border-line pl-4" />
                </nav>
              )}
              <div className="rounded-[20px] bg-navy p-6 text-white/75">
                <p className="font-heading text-lg leading-snug text-white">Otomatlarınızı tek panelden yönetin</p>
                <p className="mt-2 text-sm leading-6">Telemetri, ödeme ve stok takibi için ekibimizle görüşün.</p>
                <Link href="/iletisim/" className="btn-primary mt-5 w-full px-4 py-3">
                  Bize Ulaşın
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Yazı sonu çağrısı */}
        <div className="relative isolate mx-auto mt-20 max-w-5xl overflow-hidden rounded-[24px] bg-navy px-7 py-12 text-center sm:px-12 lg:py-16">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_0%_0%,rgb(0_107_239/0.35),transparent_70%),radial-gradient(45%_80%_at_100%_100%,rgb(0_228_252/0.3),transparent_70%)]"
          />
          <p className="font-heading text-[28px] leading-tight text-white sm:text-4xl">
            Otomatlarınızı uzaktan, kazancınızı yakından takip edin
          </p>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-white/75">
            MOBVEND akıllı ödeme terminali ve telemetri platformunun işletmenize nasıl uyacağını birlikte
            değerlendirelim.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/iletisim/" className="btn-primary">
              İletişime Geçin <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/cozumler/" className="btn border border-white/40 text-white hover:bg-white hover:text-navy">
              Çözümleri İnceleyin
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="bg-soft py-24">
          <div className="container-x">
            <h2 id="related" className="text-3xl sm:text-4xl">
              Diğer yazılar
            </h2>
            <div className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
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
    <ol className={`space-y-2.5 text-[15px] leading-6 ${className}`}>
      {post.headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="transition-colors hover:text-primary">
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
          className="grid size-10 place-items-center rounded-full bg-soft text-navy ring-1 ring-line transition-colors hover:bg-navy hover:text-white"
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
