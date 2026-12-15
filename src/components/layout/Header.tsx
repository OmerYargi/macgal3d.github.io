import Image from "next/image";
import Link from "next/link";
import { nav, site } from "@/content/site.config";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";
import { StickyHeader } from "./StickyHeader";
import { WhatsAppIcon } from "./icons";

export function Header() {
  return (
    <StickyHeader>
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-8">
        <Link href="/" aria-label="MOBVEND ana sayfa" className="shrink-0">
          <Image src="/images/logo.svg" alt="MOBVEND" width={210} height={32} preload className="h-[1.625rem] w-auto" />
        </Link>

        <nav aria-label="Ana menü" className="hidden lg:block">
          <NavLinks items={nav} />
        </nav>

        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp'tan ulaşın: ${site.phoneDisplay}`}
          className="hidden h-11 shrink-0 items-center gap-2.5 rounded-btn border border-line-strong px-4 font-mono text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink lg:inline-flex"
        >
          <WhatsAppIcon className="size-[1.125rem]" />
          {site.phoneDisplay}
        </a>

        <MobileNav />
      </div>
    </StickyHeader>
  );
}
