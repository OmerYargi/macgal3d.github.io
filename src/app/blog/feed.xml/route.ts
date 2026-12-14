import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

// Build sırasında bir kez üretilir (route handler'lar varsayılan olarak dinamiktir)
export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export async function GET() {
  const posts = await getAllPosts();
  const lastChange = posts.map((p) => p.updated ?? p.date).sort((a, b) => b.getTime() - a.getTime())[0];
  const items = posts
    .map((p) => {
      const url = `${site.url}/blog/${p.slug}/`;
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <category>${esc(p.category)}</category>
      <description>${esc(p.description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>MOBVEND Blog</title>
    <link>${site.url}/blog/</link>
    <atom:link href="${site.url}/blog/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(site.description)}</description>
    <language>tr</language>
${lastChange ? `    <lastBuildDate>${lastChange.toUTCString()}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
