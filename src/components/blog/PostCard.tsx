import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { formatDate, type PostMeta } from "@/lib/blog";

export function CategoryBadge({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-accent/10 px-3 py-1 font-heading text-[13px] font-medium text-accent ${className}`}
    >
      {children}
    </span>
  );
}

/** Tarih · okuma süresi */
export function PostDate({ post, className = "" }: { post: PostMeta; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-sm ${className}`}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays aria-hidden="true" className="size-4" />
        <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock aria-hidden="true" className="size-4" />
        {post.readingMinutes} dk okuma
      </span>
    </p>
  );
}

/** Liste kartı — tüm kart tıklanabilir (başlıktaki bağlantı ::after ile kartı kaplar) */
export function PostCard({ post, headingLevel = "h2" }: { post: PostMeta; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-soft ring-1 ring-line">
        <Image
          src={post.cover}
          alt={post.coverAlt}
          fill
          sizes="(min-width: 1024px) 370px, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
      <CategoryBadge className="mt-6 self-start">{post.category}</CategoryBadge>
      <H className="mt-4 text-xl leading-snug sm:text-[22px]">
        <Link
          href={`/blog/${post.slug}/`}
          className="transition-colors after:absolute after:inset-0 group-hover:text-primary"
        >
          {post.title}
        </Link>
      </H>
      <p className="mt-3 line-clamp-3 leading-7">{post.description}</p>
      <PostDate post={post} className="mt-auto pt-5" />
    </article>
  );
}

/** Blog ana sayfasında en yeni yazı — geniş, yatay kart */
export function FeaturedPost({ post }: { post: PostMeta }) {
  return (
    <article className="group card relative grid overflow-hidden transition-shadow duration-300 hover:shadow-card lg:grid-cols-[1.15fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden bg-soft lg:aspect-auto lg:min-h-[420px]">
        <Image
          src={post.cover}
          alt={post.coverAlt}
          fill
          preload
          sizes="(min-width: 1200px) 640px, (min-width: 1024px) 53vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 font-heading text-[13px] font-medium text-white">
            En yeni
          </span>
          <CategoryBadge>{post.category}</CategoryBadge>
        </div>
        <h2 className="mt-5 text-[28px] leading-tight sm:text-[34px]">
          <Link
            href={`/blog/${post.slug}/`}
            className="transition-colors after:absolute after:inset-0 group-hover:text-primary"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 line-clamp-3 text-lg leading-8">{post.description}</p>
        <PostDate post={post} className="mt-6" />
        <span className="mt-8 inline-flex items-center gap-2 font-heading text-sm font-medium tracking-wide text-navy uppercase transition-colors group-hover:text-primary">
          Yazıyı oku
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
