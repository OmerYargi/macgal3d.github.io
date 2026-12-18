import { BufferAttribute, BufferGeometry, Color } from "three";

/**
 * Son duraktaki teller (K38): otomat rafında yan yana dört spiral; birleşince logonun dört çizgisi olurlar.
 * Her spiral M'nin bir çizgisidir. `uMorph` 0 = raf, 1 = M: yayın ekseni M'deki çizgisine taşınır, sarım yarıçapı sıfıra iner,
 * tel kalınlaşır. Biçim köşe gölgelendiricisinde hesaplanır; her ara kare gerilen düzgün bir yaydır.
 * Ölçüler modelin birimindedir ve objects-3d/mobvend-m-yay/build_my.py ile aynıdır: tepsinin gölgesi onlarla pişirildi.
 */
const WIDTH = 1.40281;
const HEIGHT = 0.72703;
/** M: telin yarıçapı, iki tepe arası, yarı yükseklik, derinlik, bacakların düzlüğü (0 = sinüs, 1 = kırık çizgi) */
const M = { wire: 0.062, pitch: (WIDTH - 0.124) / 2, radius: HEIGHT / 2 - 0.062, depth: 0.21, sharp: 0.72 } as const;
/**
 * Raf: iki spiral arası, sarım yarıçapı, telin yarıçapı, spiralin boyu, sarım sayısı. Bakış açısıyla (ModelSpiralMark → VIEW)
 * birlikte seçildi: ekranda ne komşu halkalar ne de komşu sıralar üst üste biner; tel sayısı tek bakışta okunur.
 */
const COIL = { lane: 0.53, radius: 0.136, wire: 0.012, length: 1.04, turns: 6 } as const;
/** Tepsinin üst yüzü */
const FLOOR = -HEIGHT / 2 - 0.004;

/** M'nin soldan sağa rengi: logonun dört çizgisi (lib/brand-mark.ts) */
const KEYS: readonly (readonly [number, string])[] = [
  [0, "#00D1EA"], [0.2, "#00E4FC"], [0.3, "#007FC6"], [0.46, "#007FC6"],
  [0.54, "#00A0F0"], [0.7, "#00C1FB"], [0.8, "#00A6FB"], [1, "#006BEF"],
];
const STOPS = KEYS.map(([at, hex]) => [at, new Color(hex)] as const);

function colorAt(t: number, out: Color) {
  const i = Math.max(1, STOPS.findIndex(([at]) => t <= at));
  const [a, from] = STOPS[i - 1];
  const [b, to] = STOPS[i];
  const k = (t - a) / (b - a);
  return out.copy(from).lerp(to, k * k * (3 - 2 * k));
}

/**
 * Dört telin iskeleti. `position` = (telin kesri: 0 ön uç – 1 arka uç, uçtaki taşma, kesitin ölçeği), `normal` = (kesitteki yön),
 * `strand` = (kaçıncı tel, uç M'nin içinde mi). Gerçek konum gölgelendiricide hesaplanır; `frustumCulled` kapalı olmalı.
 */
export function wireGeometry(rings = 240, sides = 20, cap = 5) {
  const position: number[] = [];
  const normal: number[] = [];
  const strand: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const c = new Color();
  const rows: [number, number, number][] = [];
  const arc = (k: number) => (Math.PI / 2) * (k / cap);
  for (let k = cap; k > 0; k--) rows.push([0, -Math.sin(arc(k)), Math.cos(arc(k))]);
  for (let i = 0; i <= rings; i++) rows.push([i / rings, 0, 1]);
  for (let k = 1; k <= cap; k++) rows.push([1, Math.sin(arc(k)), Math.cos(arc(k))]);

  for (let leg = 0; leg < 4; leg++) {
    const base = position.length / 3;
    rows.forEach((row, i) => {
      // M'deki yeri (0–4): tek numaralı çizgiler yukarıdan aşağı iner
      const at = leg + (leg % 2 === 0 ? row[0] : 1 - row[0]);
      colorAt(at / 4, c);
      const inner = row[1] !== 0 && at > 0 && at < 4 ? 1 : 0;
      for (let j = 0; j < sides; j++) {
        const q = (j / sides) * Math.PI * 2;
        position.push(...row);
        normal.push(Math.cos(q), Math.sin(q), 0);
        strand.push(leg, inner);
        color.push(c.r, c.g, c.b);
        if (i === rows.length - 1) continue;
        const a = base + i * sides + j;
        const b = base + i * sides + ((j + 1) % sides);
        index.push(a, b, b + sides, a, b + sides, a + sides);
      }
    });
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  g.setAttribute("strand", new BufferAttribute(new Float32Array(strand), 2));
  g.setAttribute("color", new BufferAttribute(new Float32Array(color), 3));
  g.setIndex(index);
  return g;
}

const f = (v: number) => v.toFixed(6);

/**
 * Köşe gölgelendiricisinin parçaları. `coilPoint(u)`: telin `u` kesrindeki ekseni ve dışa bakan yönü. `uPhase`: yayların kendi
 * ekseninde dönüşü (radyan); arttıkça sarımlar rafın önüne ilerler, gerçek otomatta olduğu gibi.
 */
export const WIRE_VERTEX = {
  pars: /* glsl */ `
uniform float uMorph;
uniform float uPhase;
attribute vec2 strand;
float coilK;
vec3 markPoint(float a) {
  float r = mod(a, PI);
  return vec3(
    ${f(M.pitch / 2)} * (a / PI + ${f(M.sharp)} * (0.5 - 0.5 * cos(r) - r / PI)) - ${f(M.pitch)},
    ${f(-M.radius)} * cos(a),
    ${f(M.depth)} * sin(a)
  );
}
vec3 coilAxis(float u) {
  float way = mod(strand.x, 2.0) < 0.5 ? u : 1.0 - u;
  vec3 shelf = vec3(${f(COIL.lane)} * (strand.x - 1.5), ${f(FLOOR + COIL.radius + COIL.wire)}, ${f(COIL.length)} * (0.5 - u));
  // uçta bir sonraki çizginin yayına taşmasın diye açı çizginin içinde tutulur
  return mix(shelf, markPoint((strand.x + clamp(way, 0.00001, 0.99999)) * PI), coilK);
}
void coilPoint(float u, out vec3 point, out vec3 outward) {
  float lo = max(u - 0.002, 0.0);
  float hi = min(u + 0.002, 1.0);
  vec3 along = normalize(coilAxis(hi) - coilAxis(lo));
  vec3 e1 = normalize(vec3(1.0, 0.0, 0.0) - along * along.x);
  vec3 e2 = cross(along, e1);
  // M'de burulma sıfırdır: burulan kesit, bacakların kenarını dalgalı gösterirdi
  float q = 2.0 * PI * ${f(COIL.turns)} * (1.0 - coilK) * u + uPhase;
  outward = e1 * cos(q) + e2 * sin(q);
  point = coilAxis(u) + outward * ${f(COIL.radius)} * (1.0 - smoothstep(0.05, 0.78, uMorph));
}`,
  normal: /* glsl */ `
coilK = smoothstep(0.0, 1.0, uMorph);
vec3 coilAt, coilOut, coilA, coilB, coilSkip;
coilPoint(position.x, coilAt, coilOut);
coilPoint(min(position.x + 0.002, 1.0), coilB, coilSkip);
coilPoint(max(position.x - 0.002, 0.0), coilA, coilSkip);
vec3 coilAlong = normalize(coilB - coilA);
coilOut = normalize(coilOut - coilAlong * dot(coilOut, coilAlong));
vec3 coilRound = coilOut * normal.x + cross(coilAlong, coilOut) * normal.y;
vec3 coilCap = coilRound * position.z + coilAlong * position.y * (1.0 - strand.y * uMorph);
vec3 objectNormal = normalize(coilRound * position.z + coilAlong * position.y);`,
  position: /* glsl */ `
vec3 transformed = coilAt + coilCap * mix(${f(COIL.wire)}, ${f(M.wire)}, smoothstep(0.3, 1.0, uMorph));`,
} as const;
