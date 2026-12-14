"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/base-path";

/** Sessiz, döngüsel arka plan videosu — yalnızca görünür alana yaklaşınca indirilir (3,5 MB). */
export function LazyVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        v.src = asset(src);
        if (!reduce) v.play().catch(() => {});
      },
      { rootMargin: "300px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" className={className} />;
}
