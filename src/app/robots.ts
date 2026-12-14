import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Statik çıktı (GitHub Pages): build sırasında bir kez üretilir
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
