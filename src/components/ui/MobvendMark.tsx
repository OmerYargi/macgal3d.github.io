import { MARK_STROKE, MARK_STROKES, MARK_VIEWBOX } from "@/lib/brand-mark";

/**
 * MOBVEND "M" işareti (SVG). `draw` açıkken çizgiler sırayla çizilir (yükleme ekranı).
 * Dekoratiftir; erişilebilir ad gerekiyorsa `title` verin.
 */
export function MobvendMark({
  className = "",
  draw = false,
  title,
  idPrefix = "mm",
}: {
  className?: string;
  draw?: boolean;
  title?: string;
  idPrefix?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${MARK_VIEWBOX.width} ${MARK_VIEWBOX.height}`}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        {MARK_STROKES.map((s, i) => (
          <linearGradient
            key={i}
            id={`${idPrefix}-${i}`}
            gradientUnits="userSpaceOnUse"
            x1={s.from[0]}
            y1={s.from[1]}
            x2={s.to[0]}
            y2={s.to[1]}
          >
            <stop offset="0" stopColor={s.colors[0]} />
            <stop offset="1" stopColor={s.colors[1]} />
          </linearGradient>
        ))}
      </defs>
      {MARK_STROKES.map((s, i) => (
        <line
          key={i}
          x1={s.from[0]}
          y1={s.from[1]}
          x2={s.to[0]}
          y2={s.to[1]}
          stroke={`url(#${idPrefix}-${i})`}
          strokeWidth={MARK_STROKE}
          strokeLinecap="round"
          pathLength={1}
          className={draw ? "loader-stroke" : undefined}
          style={draw ? { animationDelay: `${0.12 * i}s` } : undefined}
        />
      ))}
    </svg>
  );
}
