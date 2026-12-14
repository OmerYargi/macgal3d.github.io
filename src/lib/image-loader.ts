import { asset } from "./base-path";

/**
 * Statik çıktı (GitHub Pages) için next/image yükleyicisi: görsel sunucusu olmadığından dosya olduğu gibi verilir.
 * public/images altındaki görseller zaten WebP ve küçük (en büyüğü ≈ 85 KB).
 * `?w=` yalnızca Next'in "genişlik kullanılmıyor" uyarısını önler; GitHub Pages sorgu dizesini yok sayar.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/")) return src;
  return `${asset(src)}?w=${width}`;
}
