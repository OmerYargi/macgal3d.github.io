import { SiteShell } from "@/components/layout/SiteShell";

/** Blog, sitenin ana sayfa dışındaki tek bölümüdür; klasik kabukla (üst menü + alt bilgi) sunulur. */
export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return <SiteShell>{children}</SiteShell>;
}
