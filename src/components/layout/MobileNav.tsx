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
        className="grid size-11 place-items-center rounded-btn text-white"
      >
        <Menu className="size-7" />
      </button>

      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            className={`fixed inset-0 z-[60] bg-night/97 transition-opacity ${
              open ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={!open}
          >
            <div className="container-x flex h-[72px] items-center justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Menüyü kapat"
                tabIndex={open ? 0 : -1}
                className="grid size-11 place-items-center rounded-btn text-white"
              >
                <X className="size-7" />
              </button>
            </div>
            <nav aria-label="Mobil menü" className="container-x mt-8">
              <ul className="space-y-6">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className="font-heading text-3xl font-medium text-[#f2f2f2] hover:text-cyan"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-12 space-y-2 text-white/80">
                <a href={site.phoneHref} tabIndex={open ? 0 : -1} className="block text-lg">
                  {site.phoneDisplay}
                </a>
                <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1} className="block text-lg">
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
