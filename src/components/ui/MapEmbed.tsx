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
    <div className={`relative overflow-hidden rounded-[20px] bg-[#e9eef6] ${className}`}>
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
          {/* alt karartma: beyaz uyarı metni açık renkli harita üzerinde okunabilsin */}
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-navy/85 via-navy/35 to-transparent" />

          {/* iğne */}
          <div aria-hidden="true" className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-full">
            <span className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/25 animate-[ring_2s_ease-out_infinite]" />
            <span className="relative grid size-12 place-items-center rounded-full rounded-br-none bg-primary text-white shadow-[0_10px_25px_-6px_rgb(0_107_239/0.6)] rotate-45">
              <MapPin className="size-6 -rotate-45" />
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-6 text-center">
            <button
              type="button"
              onClick={() => setActive(true)}
              disabled={active}
              className="btn bg-white px-6 py-3.5 text-navy shadow-soft hover:bg-navy hover:text-white disabled:cursor-wait disabled:opacity-90"
            >
              <MousePointerClick aria-hidden="true" className="size-4" />
              {active ? "Harita yükleniyor…" : "Haritayı göster"}
            </button>
            <p className="max-w-sm text-xs leading-5 text-white/90">
              Harita Google tarafından sağlanır. Gösterdiğinizde Google&apos;a bağlantı kurulur.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Hafif, statik harita çizimi (dış istek yok) */
function MapIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <rect width="800" height="500" fill="#e9eef6" />
      {/* yeşil alanlar / su */}
      <path d="M0 360 C120 330 180 420 300 400 S420 470 520 500 L0 500Z" fill="#cfe8d6" />
      <path d="M610 0 C640 80 700 120 800 110 L800 0Z" fill="#cfe1f5" />
      <rect x="470" y="190" width="120" height="80" rx="10" fill="#d7ecdc" />
      {/* bloklar */}
      <g fill="#dde4ef">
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
      <g stroke="#ffffff" strokeLinecap="round" fill="none">
        <path d="M-10 150 H820" strokeWidth="22" />
        <path d="M210 -10 V510" strokeWidth="18" />
        <path d="M450 -10 C440 160 470 300 540 510" strokeWidth="22" />
        <path d="M-10 310 C200 300 420 310 820 300" strokeWidth="14" />
        <path d="M610 -10 V510" strokeWidth="12" />
      </g>
      {/* ara sokaklar */}
      <g stroke="#ffffff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M110 -10 V300" />
        <path d="M330 -10 V300" />
        <path d="M700 150 V500" />
        <path d="M450 230 H820" />
      </g>
      {/* ana yol orta çizgisi */}
      <path d="M-10 150 H820" stroke="#f6c66b" strokeWidth="3" strokeDasharray="14 12" fill="none" opacity="0.8" />
    </svg>
  );
}
