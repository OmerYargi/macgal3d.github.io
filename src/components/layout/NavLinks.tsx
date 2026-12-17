"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Masaüstü menü bağlantıları; bulunulan sayfa aria-current ve alt çizgiyle işaretlenir. */
export function NavLinks({ items }: { items: readonly { label: string; href: string; wide?: boolean }[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <ul className="flex items-center gap-6 xl:gap-9">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href} className={item.wide ? "hidden xl:block" : undefined}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative py-2 text-[0.9375rem] whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-ink after:transition-transform after:duration-300 ${
                active ? "font-medium text-ink after:scale-x-100" : "text-body after:scale-x-0 hover:text-ink hover:after:scale-x-100"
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
