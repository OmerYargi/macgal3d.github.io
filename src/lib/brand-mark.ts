/**
 * MOBVEND "M" işaretinin geometrisi — public/images/mobvend-mark.svg dosyasından birebir alındı.
 * İşaret, yuvarlak uçlu 4 kalın çizgiden (kapsülden) oluşur. Hem SVG logo bileşeni
 * (components/ui/MobvendMark.tsx) hem de 3D logo (components/three/parts/MMark3D.tsx) bu veriyi kullanır.
 * Çizim sırası önemlidir: dizideki sonraki çizgi öncekinin üstünde görünür.
 */
export const MARK_VIEWBOX = { width: 140.281, height: 72.703 } as const;
export const MARK_STROKE = 28.703;

export type MarkStroke = {
  from: readonly [number, number];
  to: readonly [number, number];
  /** Çizgi boyunca renk geçişi (başlangıç → bitiş). Tek renkse ikisi aynı. */
  colors: readonly [string, string];
};

export const MARK_STROKES: readonly MarkStroke[] = [
  { from: [42.246, 14.352], to: [70.141, 58.352], colors: ["#007FC6", "#007FC6"] },
  { from: [98.035, 14.352], to: [125.93, 58.352], colors: ["#00B3FF", "#006BEF"] },
  { from: [70.141, 58.352], to: [98.035, 14.352], colors: ["#00A0F0", "#00C1FB"] },
  { from: [14.352, 58.352], to: [42.246, 14.352], colors: ["#00D1EA", "#00E4FC"] },
];
