"use client";

import { useEffect, useState } from "react";

/**
 * Giriş başlığında dönen kelime. Tek vurgu rengiyle (gradyan/parlama yok) alt satırda durur;
 * satır yüksekliği sabit olduğu için kelime değişirken sayfa kaymaz.
 */
export function RotatingWords({ words, interval = 2600 }: { words: readonly string[]; interval?: number }) {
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
      <span key={i} aria-hidden="true" className="inline-block animate-word text-primary">
        {words[i]}
      </span>
    </span>
  );
}
