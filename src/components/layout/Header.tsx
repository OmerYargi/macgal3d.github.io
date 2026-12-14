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
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="MOBVEND ana sayfa" className="shrink-0">
          {/* Açık renk logo (koyu zemin için) */}
          <Image src="/images/logo-light.svg" alt="MOBVEND" width={210} height={32} preload className="h-7 w-auto" />
        </Link>

        <nav aria-label="Ana menü" className="hidden lg:block">
          <NavLinks items={nav} />
        </nav>

        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group hidden items-center gap-3 rounded-btn px-2 py-1 lg:flex"
        >
          <WhatsAppIcon className="size-7 text-[#25D366]" />
          <span className="leading-tight">
            <span className="block text-[12px] text-mist">WhatsApp&apos;tan ulaşın</span>
            <span className="block font-heading text-[15px] font-medium text-white transition-colors group-hover:text-cyan">
              {site.phoneDisplay}
            </span>
          </span>
        </a>

        <MobileNav />
      </div>
    </StickyHeader>
  );
}
