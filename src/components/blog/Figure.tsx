import Image from "next/image";

/**
 * Boyutu belli görsel + alt yazı. Genişlik/yükseklik verildiği için sayfa yüklenirken kayma olmaz.
 * MDX'te: <Figure src="/images/blog/panel.webp" alt="..." width={1600} height={900} caption="..." />
 */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <figure>
      <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 768px) 720px, 100vw" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
