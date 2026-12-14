"use client";

import { useEffect, useRef } from "react";

/**
 * Footer'daki dev "MOBVEND" filigranı + fare etkileşimi.
 * - Işıldak: imleci takip eden yumuşak bir ışık, aydınlattığı yerde harfleri marka renkleriyle parlatır.
 *   Fare footer'ın neresinde olursa olsun ışık harflerin hizasında yatay olarak takip eder.
 * - Parallax: yazı imlece göre hafifçe ters yöne kayar ("hareketi azalt" tercihinde kapalı).
 * Konum React render'ı tetiklemeden CSS değişkenlerine yazılır; dokunmatikte devre dışı.
 */
export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const footer = el?.closest("footer");
    if (!el || !footer) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const target = { x: 0.5, y: 0.6, on: 0 };
    const cur = { x: 0.5, y: 0.6, on: 0 };
    let raf = 0;

    const tick = () => {
      cur.x += (target.x - cur.x) * 0.12;
      cur.y += (target.y - cur.y) * 0.12;
      cur.on += (target.on - cur.on) * 0.1;
      el.style.setProperty("--wx", `${(cur.x * 100).toFixed(2)}%`);
      el.style.setProperty("--wy", `${(cur.y * 100).toFixed(2)}%`);
      el.style.setProperty("--won", cur.on.toFixed(3));
      if (!reduce) el.style.setProperty("--wshift", `${((0.5 - cur.x) * 28).toFixed(2)}px`);
      const moving =
        Math.abs(target.x - cur.x) > 0.0005 || Math.abs(target.y - cur.y) > 0.0005 || Math.abs(target.on - cur.on) > 0.002;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      target.x = Math.min(1.05, Math.max(-0.05, (e.clientX - r.left) / r.width));
      // dikeyde harflerin bandında tut: imleç yukarıdaysa ışık harflerin üst kısmında kalır
      target.y = Math.min(0.95, Math.max(0.25, (e.clientY - r.top) / r.height));
      target.on = 1;
      kick();
    };
    const onLeave = () => {
      target.on = 0;
      kick();
    };

    footer.addEventListener("pointermove", onMove);
    footer.addEventListener("pointerleave", onLeave);
    return () => {
      footer.removeEventListener("pointermove", onMove);
      footer.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative h-[clamp(56px,12.5vw,170px)] overflow-hidden select-none"
    >
      <div className="absolute inset-0 [translate:var(--wshift,0px)_0]">
        {/* temel katman: soluk, içi boş harfler */}
        <Wordmark id="footer-wm" fill={["#ffffff", 0.1, 0]} stroke="rgb(255 255 255 / 0.07)" />

        {/* parlayan katman: yalnızca ışıldak dairesinin içinde görünür */}
        <div
          className="absolute inset-0 [mask-image:radial-gradient(260px_200px_at_var(--wx,50%)_var(--wy,60%),black,transparent_70%)]"
          style={{ opacity: "var(--won, 0)" }}
        >
          <Wordmark id="footer-wm-hi" gradient stroke="rgb(255 255 255 / 0.35)" />
        </div>
      </div>
    </div>
  );
}

function Wordmark({
  id,
  fill,
  gradient,
  stroke,
}: {
  id: string;
  fill?: [string, number, number];
  gradient?: boolean;
  stroke: string;
}) {
  return (
    <svg viewBox="0 0 1000 170" className="absolute top-0 left-1/2 w-[min(1400px,112%)] max-w-none -translate-x-1/2">
      <defs>
        {gradient ? (
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--c-blue)" stopOpacity="0.75" />
            <stop offset="0.5" stopColor="var(--c-sky)" stopOpacity="0.75" />
            <stop offset="1" stopColor="var(--c-cyan)" stopOpacity="0.75" />
          </linearGradient>
        ) : (
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={fill![0]} stopOpacity={fill![1]} />
            <stop offset="0.75" stopColor={fill![0]} stopOpacity={fill![2]} />
          </linearGradient>
        )}
      </defs>
      <text
        x="500"
        y="165"
        textAnchor="middle"
        fontFamily="var(--font-outfit), sans-serif"
        fontWeight="700"
        fontSize="215"
        letterSpacing="-6"
        fill={`url(#${id})`}
        stroke={stroke}
        strokeWidth="1.2"
      >
        MOBVEND
      </text>
    </svg>
  );
}
