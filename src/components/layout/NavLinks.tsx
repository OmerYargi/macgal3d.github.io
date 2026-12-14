"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Masaüstü menü bağlantıları; bulunulan sayfa aria-current ve alt çizgiyle işaretlenir. */
export function NavLinks({ items }: { items: readonly { label: string; href: string }[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <ul className="flex items-center gap-7">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative py-2 font-heading text-[14px] font-medium tracking-wide uppercase transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-cyan after:transition-transform ${
                active ? "text-white after:scale-x-100" : "text-white/70 after:scale-x-0 hover:text-white hover:after:scale-x-100"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
