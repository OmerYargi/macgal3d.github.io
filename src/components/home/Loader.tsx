"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { home } from "@/content/site.config";
import { MobvendMark } from "@/components/ui/MobvendMark";
import { getLoad, subscribeLoad } from "@/components/three/ui-store";

/**
 * Yükleme ekranı (yalnızca sahne modunda görünür; bkz. globals.css → .cine-loader).
 * İlerleme gerçek adımlara bağlıdır: 3D kodu indi → sahne kuruldu → gölgelendiriciler derlendi → hazır.
 * - Sahne hazır olunca `html[data-scene="ready"]` yazılır ve ekran kaybolur.
 * - Sahne gecikirse CSS ekranı en geç 8 sn'de kendiliğinden kaldırır.
 * - pointer-events: none — yükleme sırasında bile sayfa kaydırılabilir kalır.
 */
export function Loader() {
  const target = useSyncExternalStore(subscribeLoad, getLoad, () => 0);
  const line = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  // Sayı ve çizgi hedefe doğru akıcı ilerler (adımlar sıçramasın)
  useEffect(() => {
    let raf = 0;
    const step = () => {
      shown.current += (target - shown.current) * 0.14;
      if (target - shown.current < 0.004) shown.current = target;
      if (line.current) line.current.style.transform = `scaleX(${shown.current})`;
      if (num.current) num.current.textContent = String(Math.round(shown.current * 100)).padStart(3, "0");
      if (shown.current !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <div className="cine-loader" role="status" aria-label={home.loader.label}>
      <MobvendMark draw idPrefix="loader-mark" className="cine-loader-mark" />
      <div className="cine-loader-row" aria-hidden="true">
        <span className="cine-loader-track">
          <span ref={line} className="cine-loader-line" />
        </span>
        <span ref={num} className="cine-loader-num">
          000
        </span>
      </div>
    </div>
  );
}
