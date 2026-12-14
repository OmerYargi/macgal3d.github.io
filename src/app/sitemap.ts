import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

// Statik çıktı (GitHub Pages): build sırasında bir kez üretilir
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    { path: "/", priority: 1 },
    { path: "/cozumler/", priority: 0.9 },
    { path: "/hakkimizda/", priority: 0.7 },
    { path: "/sss/", priority: 0.6 },
    { path: "/iletisim/", priority: 0.8 },
    { path: "/gizlilik-politikasi/", priority: 0.3 },
    { path: "/cerez-politikasi/", priority: 0.3 },
  ];
  const posts = await getAllPosts();
  // Yazılarda gerçek değişiklik tarihi kullanılır (her build'de "bugün" yazmak Google'ın lastmod'a güvenini kırar)
  const latest = posts.map((p) => p.updated ?? p.date).sort((a, b) => b.getTime() - a.getTime())[0];

  return [
    ...pages.map((p) => ({ url: `${site.url}${p.path}`, lastModified: new Date(), priority: p.priority })),
    { url: `${site.url}/blog/`, lastModified: latest ?? new Date(), priority: 0.8 },
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}/`, lastModified: p.updated ?? p.date, priority: 0.7 })),
  ];
}
