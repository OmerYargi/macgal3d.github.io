"use client";

import { useState } from "react";
import { MapPin, MousePointerClick } from "lucide-react";

/**
 * Google Haritalar — "tıklayınca yükle".
 * Sayfa açılırken Google'a hiçbir istek gitmez (IP aktarımı / çerez yok, ~1 MB JS yüklenmez).
 * Ziyaretçi "Haritayı göster"e bastığında gerçek iframe yüklenir. Bkz. Çerez Politikası §3.
 */
export function MapEmbed({ src, title, className = "" }: { src: string; title: string; className?: string }) {
  const [active, setActive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden rounded-media border border-line bg-sunken ${className}`}>
      {active && (
        <iframe
          src={src}
          title={title}
          onLoad={() => setLoaded(true)}
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className={`absolute inset-0 size-full border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {/* Önizleme (yer tutucu): çizimle harita + iğne + yükleme butonu */}
      {!loaded && (
        <div className="absolute inset-0">
          <MapIllustration />

          {/* iğne */}
          <div aria-hidden="true" className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-full">
            <span className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 animate-[ring_2s_ease-out_infinite] rounded-full bg-primary/25" />
            <span className="relative grid size-12 rotate-45 place-items-center rounded-full rounded-br-none bg-primary text-white">
              <MapPin className="size-6 -rotate-45" />
            </span>
          </div>

          {/* Açıklama beyaz bir şeritte durur: harita çizimi üzerinde okunaklı kalır */}
          <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-raised sm:inset-x-5 sm:bottom-5 sm:flex-row sm:items-center sm:gap-5">
            <button
              type="button"
              onClick={() => setActive(true)}
              disabled={active}
              className="btn-primary shrink-0 disabled:cursor-wait disabled:opacity-80"
            >
              <MousePointerClick aria-hidden="true" className="size-4" />
              {active ? "Harita yükleniyor…" : "Haritayı göster"}
            </button>
            <p className="text-xs leading-5 text-body">
              Harita Google tarafından sağlanır. Gösterdiğinizde Google&apos;a bağlantı kurulur.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Hafif, statik harita çizimi (dış istek yok). Renkler temadan gelir: zemin, yapı adaları, su, yollar. */
function MapIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <rect width="800" height="500" className="fill-sunken" />
      {/* açık alanlar / su */}
      <path d="M0 360 C120 330 180 420 300 400 S420 470 520 500 L0 500Z" className="fill-paper" />
      <path d="M610 0 C640 80 700 120 800 110 L800 0Z" className="fill-primary-soft" />
      <rect x="470" y="190" width="120" height="80" rx="10" className="fill-paper" />
      {/* yapı adaları */}
      <g className="fill-mist/30">
        <rect x="40" y="40" width="150" height="90" rx="8" />
        <rect x="230" y="40" width="190" height="90" rx="8" />
        <rect x="40" y="170" width="150" height="120" rx="8" />
        <rect x="230" y="170" width="190" height="120" rx="8" />
        <rect x="640" y="160" width="130" height="130" rx="8" />
        <rect x="470" y="40" width="110" height="110" rx="8" />
        <rect x="640" y="330" width="130" height="130" rx="8" />
        <rect x="560" y="320" width="50" height="140" rx="8" />
      </g>
      {/* ana yollar */}
      <g className="stroke-surface" strokeLinecap="round" fill="none">
        <path d="M-10 150 H820" strokeWidth="22" />
        <path d="M210 -10 V510" strokeWidth="18" />
        <path d="M450 -10 C440 160 470 300 540 510" strokeWidth="22" />
        <path d="M-10 310 C200 300 420 310 820 300" strokeWidth="14" />
        <path d="M610 -10 V510" strokeWidth="12" />
      </g>
      {/* ara sokaklar */}
      <g className="stroke-surface" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M110 -10 V300" />
        <path d="M330 -10 V300" />
        <path d="M700 150 V500" />
        <path d="M450 230 H820" />
      </g>
    </svg>
  );
}
