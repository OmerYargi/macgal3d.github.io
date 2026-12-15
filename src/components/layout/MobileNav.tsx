"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { nav, site } from "@/content/site.config";

export function MobileNav() {
  const pathname = usePathname();
  // Menünün açıldığı sayfa; sayfa değişince (ileri/geri dahil) menü kendiliğinden kapalı sayılır
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean) => setOpenOn(v ? pathname : null);
  // Portal yalnızca istemcide (SSR'da document yok)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Menüyü aç"
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="-mr-2 grid size-11 place-items-center rounded-btn text-ink"
      >
        <Menu className="size-6" strokeWidth={1.75} />
      </button>

      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            className={`fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-paper transition-opacity duration-200 ${
              open ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={!open}
          >
            <div className="container-x flex h-[var(--header-h)] shrink-0 items-center justify-end border-b border-line">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Menüyü kapat"
                tabIndex={open ? 0 : -1}
                className="-mr-2 grid size-11 place-items-center rounded-btn text-ink"
              >
                <X className="size-6" strokeWidth={1.75} />
              </button>
            </div>
            <nav aria-label="Mobil menü" className="container-x flex flex-1 flex-col justify-between pt-4 pb-10">
              <ul>
                {nav.map((item) => {
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href} className="border-b border-line">
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        tabIndex={open ? 0 : -1}
                        aria-current={active ? "page" : undefined}
                        className={`block py-4 text-[1.75rem] leading-tight font-medium tracking-[-0.025em] ${
                          active ? "text-primary" : "text-ink"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-12 space-y-3 font-mono text-[0.9375rem] text-ink">
                <a href={site.phoneHref} tabIndex={open ? 0 : -1} className="block py-1">
                  {site.phoneDisplay}
                </a>
                <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1} className="block py-1">
                  {site.email}
                </a>
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </div>
  );
}
