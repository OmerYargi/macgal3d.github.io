"use client";

import { useEffect, useState } from "react";

export function RotatingWords({ words, interval = 2200 }: { words: readonly string[]; interval?: number }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);

  return (
    <span className="relative block">
      {/* Ekran okuyucular tüm kelimeleri bir kez okur; görsel animasyon gizlenir */}
      <span className="sr-only">{words.join(", ")}</span>
      <span key={i} aria-hidden="true" className="text-gradient inline-block animate-word pb-2">
        {words[i]}
      </span>
    </span>
  );
}
