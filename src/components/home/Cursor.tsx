"use client";

import { useEffect, useRef } from "react";

/**
 * Özel imleç (yalnızca fare + "hareketi azalt" kapalıyken): küçük bir nokta imleci tam izler,
 * çevresindeki halka yumuşak bir gecikmeyle gelir ve tıklanabilir öğelerin üzerinde büyür.
 * Yalnızca sahne ve çerçeve üzerinde (ZONE) çalışır; panellerde, alt bilgide, formlarda ve çerez
 * bandında sistem imleci kalır. Aynı liste globals.css → "özel imleç" bölümünde de vardır.
 * Dokunmatik cihazlarda hiç oluşturulmaz.
 */
const ZONE = "#main, .cine-top, .cine-rail, .cine-cue";

export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;
    const html = document.documentElement;
    html.dataset.cursor = "on";

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-14 * dt);
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.1) raf = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const t = e.target as Element | null;
      const native = !t?.closest?.(ZONE);
      const hot = !native && !!t?.closest?.("a, button, summary, label, [role='button']");
      if (root.current) root.current.dataset.state = native ? "off" : hot ? "hot" : "on";
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const leave = () => {
      if (root.current) root.current.dataset.state = "off";
    };

    window.addEventListener("pointermove", move, { passive: true });
    html.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      html.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      cancelAnimationFrame(raf);
      delete html.dataset.cursor;
    };
  }, []);

  return (
    <div ref={root} className="cine-cursor" data-state="off" aria-hidden="true">
      <div ref={ring} className="cine-cursor-ring" />
      <div ref={dot} className="cine-cursor-dot" />
    </div>
  );
}
