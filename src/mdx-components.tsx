import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { Callout } from "@/components/blog/Callout";
import { Figure } from "@/components/blog/Figure";
import { slugify } from "@/lib/slugify";

/** React çocuklarından düz metin (başlık id'si için) */
const textOf = (n: ReactNode): string => {
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(n)) return textOf(n.props.children);
  return "";
};

/** Bağlantı simgeli başlık — içindekiler tablosu ve "bu bölümü paylaş" için id taşır */
function Heading({ as: Tag, children }: { as: "h2" | "h3"; children?: ReactNode }) {
  const id = slugify(textOf(children));
  return (
    <Tag id={id} className="group">
      {children}
      <a href={`#${id}`} aria-label="Bu bölümün bağlantısı" className="heading-anchor">
        #
      </a>
    </Tag>
  );
}

const components = {
  // Sayfada tek <h1> (yazı başlığı) olsun: yazı içindeki "# Başlık" da h2'ye çevrilir
  h1: ({ children }) => <Heading as="h2">{children}</Heading>,
  h2: ({ children }) => <Heading as="h2">{children}</Heading>,
  h3: ({ children }) => <Heading as="h3">{children}</Heading>,
  a: ({ href = "", children }) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  // ![alt](/images/blog/x.webp) — boyutu bilinmediği için oran korunarak tam genişlik; boyut verilecekse <Figure> kullanın
  img: ({ src, alt }) => (
    <Image
      src={String(src)}
      alt={alt ?? ""}
      width={0}
      height={0}
      sizes="(min-width: 768px) 720px, 100vw"
      className="h-auto w-full"
    />
  ),
  // Geniş tablolar mobilde sayfayı değil yalnızca kendini kaydırsın
  table: (props) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
  Callout,
  Figure,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
