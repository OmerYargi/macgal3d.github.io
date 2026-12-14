import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/**
 * GitHub Pages için tamamen statik çıktı: `npm run build` → out/ klasörü.
 * Sunucu yok; bu yüzden next.config'teki redirects/headers ve Server Actions kullanılmaz (bkz. docs/DECISIONS.md K19).
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  // Proje sayfası olarak yayınlanırken (kullanici.github.io/<repo>/) alt klasör; özel alan adında boş
  basePath: basePath || undefined,
  // WordPress URL yapısı (/iletisim/) birebir korunur: out/iletisim/index.html — SEO kaybı olmaması için
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    // Görsel optimizasyon sunucusu yok: dosyalar olduğu gibi (alt klasör önekiyle) verilir
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
};

// Blog yazıları (src/content/blog/*.mdx). Eklentiler metin olarak verilir — Turbopack yalnızca bu biçimi kabul eder.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", "remark-frontmatter", ["remark-mdx-frontmatter", { name: "frontmatter" }]],
  },
});

export default withMDX(nextConfig);
