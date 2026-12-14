"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Üst menü kabı. Sayfanın en üstünde saydamdır; kaydırınca koyu, yarı saydam bir zemine geçer.
 * Header her sayfada koyu zemin (3D sahne ya da koyu sayfa başlığı) üzerinde başladığı için
 * yazılar her zaman açık renktir.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        stuck ? "border-white/10 bg-night/85 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      {children}
    </header>
  );
}
