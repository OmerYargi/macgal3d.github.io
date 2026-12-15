"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Üst menü kabı. Sayfanın en üstünde saydamdır; kaydırınca sayfa zeminiyle aynı renkte düz bir
 * zemine ve ince bir alt çizgiye geçer (bulanıklık yok: WebGL tuvalinin üstünde her karede pahalıdır).
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        stuck ? "border-line bg-paper" : "border-transparent bg-transparent"
      }`}
    >
      {children}
    </header>
  );
}
