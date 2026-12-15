import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDate, type PostMeta } from "@/lib/blog";

/** Kategori: rozet değil, teknik etiket (site genelindeki bölüm etiketleriyle aynı dil) */
export function CategoryBadge({ children, className = "" }: { children: string; className?: string }) {
  return <span className={`t-label text-primary ${className}`}>{children}</span>;
}

/** Tarih · okuma süresi */
export function PostDate({ post, className = "" }: { post: PostMeta; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted ${className}`}>
      <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
      <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
      <span>{post.readingMinutes} dk okuma</span>
    </p>
  );
}

/** Liste kartı — tüm kart tıklanabilir (başlıktaki bağlantı ::after ile kartı kaplar) */
export function PostCard({ post, headingLevel = "h2" }: { post: PostMeta; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-media bg-sunken">
        <Image
          src={post.cover}
          alt={post.coverAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
      </div>
      <CategoryBadge className="mt-6">{post.category}</CategoryBadge>
      <H className="t-sub mt-3">
        <Link
          href={`/blog/${post.slug}/`}
          className="transition-colors after:absolute after:inset-0 group-hover:text-primary"
        >
          {post.title}
        </Link>
      </H>
      <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-6">{post.description}</p>
      <PostDate post={post} className="mt-auto pt-5" />
    </article>
  );
}

/** Blog ana sayfasında en yeni yazı — görsel solda, metin sağda; altında ince çizgi */
export function FeaturedPost({ post }: { post: PostMeta }) {
  return (
    <article className="group relative grid items-center gap-x-8 gap-y-8 border-b border-line pb-[clamp(3rem,6vw,5rem)] lg:grid-cols-12">
      <div className="relative aspect-[16/10] overflow-hidden rounded-media bg-sunken lg:col-span-7">
        <Image
          src={post.cover}
          alt={post.coverAlt}
          fill
          preload
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.02]"
        />
      </div>
      <div className="lg:col-span-5 lg:pl-4">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="t-label text-ink">En yeni</span>
          <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
          <CategoryBadge>{post.category}</CategoryBadge>
        </p>
        <h2 className="t-heading mt-5">
          <Link
            href={`/blog/${post.slug}/`}
            className="transition-colors after:absolute after:inset-0 group-hover:text-primary"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 line-clamp-3 leading-7">{post.description}</p>
        <PostDate post={post} className="mt-6" />
        <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors group-hover:text-primary">
          Yazıyı oku
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
          />
        </span>
      </div>
    </article>
  );
}
