import fs from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import { cache } from "react";
import { z } from "zod";
import { slugify } from "./slugify";

/**
 * Blog yazıları: src/content/blog/<adres>.mdx — dosya adı yazının adresidir (/blog/<adres>/).
 * Her şey build sırasında okunur; yayındaki sunucu dosya sistemine dokunmaz.
 */
const DIR = path.join(process.cwd(), "src", "content", "blog");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WORDS_PER_MINUTE = 200;

const frontmatterSchema = z.object({
  title: z.string().trim().min(10).max(110),
  // Google arama sonucunda ~155 karakterden sonrasını keser
  description: z.string().trim().min(50).max(200),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  category: z.string().trim().min(2),
  cover: z.string().startsWith("/images/", "Kapak görseli public/images/ altında olmalı (ör. /images/blog/kapak.webp)."),
  coverAlt: z.string().trim().min(5),
  author: z.string().trim().default("MOBVEND Ekibi"),
  draft: z.boolean().default(false),
});

export type PostMeta = z.infer<typeof frontmatterSchema> & {
  slug: string;
  readingMinutes: number;
  headings: { id: string; text: string }[];
};
export type Post = PostMeta & { Content: ComponentType };

const stripFrontmatter = (raw: string) => raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

/** Kod blokları dışındaki "## Başlık" satırları → içindekiler tablosu */
function extractHeadings(body: string) {
  const headings: PostMeta["headings"] = [];
  let inFence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const m = !inFence && /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    // **kalın**, `kod`, [bağlantı](adres) işaretlerini at — mdx-components'teki id ile aynı metin elde edilmeli
    const text = m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`~]/g, "");
    headings.push({ id: slugify(text), text });
  }
  return headings;
}

function readingMinutes(body: string) {
  const prose = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/<[^>]+>/g, " ");
  const words = prose.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

const loadPost = cache(async (slug: string): Promise<Post> => {
  const [raw, mod] = await Promise.all([
    fs.readFile(path.join(DIR, `${slug}.mdx`), "utf8"),
    import(`@/content/blog/${slug}.mdx`) as Promise<{ default: ComponentType; frontmatter?: unknown }>,
  ]);
  const parsed = frontmatterSchema.safeParse(mod.frontmatter ?? {});
  if (!parsed.success) {
    throw new Error(`[blog] ${slug}.mdx üst bilgisi (frontmatter) hatalı:\n${z.prettifyError(parsed.error)}`);
  }
  const body = stripFrontmatter(raw);
  return {
    ...parsed.data,
    slug,
    readingMinutes: readingMinutes(body),
    headings: extractHeadings(body),
    Content: mod.default,
  };
});

/** Yayındaki yazılar, en yeni önce. Taslaklar (draft: true) yalnızca `npm run dev` sırasında görünür. */
export const getAllPosts = cache(async (): Promise<Post[]> => {
  const files = await fs.readdir(DIR).catch(() => [] as string[]);
  const slugs = files.filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4));
  for (const s of slugs) {
    if (!SLUG.test(s)) {
      throw new Error(`[blog] "${s}.mdx": dosya adı yalnızca küçük harf, rakam ve tire içermeli (ör. otomat-telemetrisi-nedir.mdx).`);
    }
  }
  const posts = await Promise.all(slugs.map(loadPost));
  return posts
    .filter((p) => !p.draft || process.env.NODE_ENV !== "production")
    .sort((a, b) => b.date.getTime() - a.date.getTime());
});

export async function getPost(slug: string) {
  return (await getAllPosts()).find((p) => p.slug === slug);
}

/** Önce aynı kategoriden, sonra en yeni yazılardan tamamlanır */
export async function getRelatedPosts(post: Post, limit = 3) {
  const others = (await getAllPosts()).filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.category === post.category);
  return [...same, ...others.filter((p) => p.category !== post.category)].slice(0, limit);
}

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(d);
