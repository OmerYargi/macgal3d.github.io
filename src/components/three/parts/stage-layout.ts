import { Vector3 } from "three";
import { world, type StopKey, type Vec3 } from "@/content/site.config";
import { STOP_ORDER } from "../stops";

/**
 * Sahne düzeni kuralları — arka plan öğelerinin (semboller, veri izleri) durakta ekranın NERESİNDE
 * görünebileceğini söyler (bkz. docs/DECISIONS.md → K24). Amaç: arka plan canlansın ama metnin ve durağın
 * asıl nesnesinin üstüne hiçbir şey binmesin.
 *
 * Her durağın kamerası (durakta dinlenirken) için iki yasak tanımlanır:
 *  - SCREEN.zones: metin sahnesinin ve üst çubuğun ekrandaki yeri,
 *  - SUBJECT: o durağın asıl nesnesinin ekranda kapladığı disk(ler).
 * Yerleşim bir kez, yüklemede hesaplanır; çalışma anında maliyeti yoktur.
 */

const A = world.anchors;
const lift = (p: Vec3, y: number): Vec3 => [p[0], p[1] + y, p[2]];
const add = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/**
 * Ekran bölgeleri ve adayların arandığı açı aralığı. Bölge birimi ekranın yarısıdır: x −1 (sol) … 1 (sağ),
 * y −1 (alt) … 1 (üst). Geniş ekranda başlık + metin sol altta, yan bilgi sağ altta; dikey ekranda metin
 * alt yarıdadır. Ölçüler metin sahnesinin gerçek kutularından alındı (K23). Bölgeler ekran kenarının ötesine
 * uzatılır (±3): metin sola, yan bilgi sağa yaslıdır; daha geniş ekranda kenara yakın öğeler de görünür olur.
 */
export const SCREEN = {
  wide: {
    aspect: 16 / 9,
    yaw: 0.62,
    pitch: [-0.14, 0.33],
    squeeze: 1,
    zones: [
      [-3, -3, 0.02, 0.24],
      [0.34, -3, 3, -0.04],
      [-3, 0.86, 3, 3],
    ],
  },
  portrait: {
    aspect: 9 / 19.5,
    yaw: 0.24,
    pitch: [-0.08, 0.46],
    // dikey ekranda nesne ekranın enini doldurur: disk yatayda daraltılır, semboller nesnenin iki yanında kalır
    squeeze: 0.55,
    zones: [
      [-3, -3, 3, 0.08],
      [-3, 0.88, 3, 3],
    ],
  },
} as const;

/** Durağın asıl nesnesi: (merkez, yarıçap — metre). Ekrandaki izdüşümü arka plan öğelerine kapalıdır. */
const SUBJECT: Record<StopKey, readonly (readonly [Vec3, number])[]> = {
  hero: [[lift(A.machine, 0.92), 1.28]],
  payment: [[lift(A.machine, 0.92), 1.6]],
  // öndeki mekân, arkadaki iki mekân, kart ve halkası (parts/ModelWallet yerleşimi)
  wallet: [
    [lift(A.wallet, 1.2), 2.5],
    [add(A.wallet, [-6.01, 1.3, 2.49]), 1.5],
    [add(A.wallet, [-2.15, 1.3, -5.03]), 1.5],
    [add(A.wallet, [-0.19, 2.2, 2.37]), 1.2],
  ],
  integration: [
    [lift(A.brandsRow, 1.2), 4.4],
    [lift(A.machine, 0.92), 1.6],
  ],
  telemetry: [[A.fleet, 5.6]],
  stock: [[lift(A.stock, 1.7), 2.95]],
  reports: [[lift(A.chart, 1.2), 4.0]],
  platform: [[A.core, 2.9]],
  applications: [[lift(A.turntable, 1.2), 3.6]],
  contact: [[A.logo, 2.75]],
};

/**
 * Son duraktaki "M" yayı (K34): M'nin dünya genişliği, sahne merkezinden yatay kayması (raf sola, motora doğru uzar) ve
 * duruşu (radyan). Hafif sağdan bakılır: tam yandan bakışta yay düz bir çizgiye, 0,45'ten fazlasında M halkalara dönüşür.
 */
export const MARK = {
  wide: { width: 3.3, shift: 0.4 },
  portrait: { width: 2.6, shift: 0.5 },
  turn: { rest: -0.24, swing: 0.1, lean: 0.08, tilt: 0.02 },
} as const;
/** Modelde M'nin genişliği ve motor gövdesinin ortası (build_my.py ile aynı; M'nin ortası 0,0,0, ön +Z) */
export const MARK_MODEL = { width: 1.40281, motor: [-1.2754, -0.1375] } as const;

/** Motorun dünyadaki yeri: bütün veri hatları burada, gövdenin içinde biter — yayı döndüren, veridir */
export function markMotor(portrait: boolean): Vec3 {
  const m = portrait ? MARK.portrait : MARK.wide;
  const k = m.width / MARK_MODEL.width;
  const x = m.shift + MARK_MODEL.motor[0] * k;
  return add(A.logo, [x * Math.cos(MARK.turn.rest), MARK_MODEL.motor[1] * k, -x * Math.sin(MARK.turn.rest)]);
}

/** Durağın asıl nesnesinin merkezi (zemindeki halka buradan yayılır) */
export const subjectCenter = (stop: StopKey): Vec3 => SUBJECT[stop][0][0];

/** Bu uzaklıktan ötedeki öğeler siste kaybolur; ekran kuralları yalnızca daha yakınlara uygulanır */
export const REACH = 30;

/** Bir noktanın bir kameradaki yeri (ekran yarısı biriminde) ve kameraya uzaklığı */
export type Seen = readonly [x: number, y: number, dist: number];
export type View = {
  stop: StopKey;
  from: Vector3;
  to: Vector3;
  fwd: Vector3;
  right: Vector3;
  up: Vector3;
  /** yarım görüş açısının tanjantları */
  tanX: number;
  tanY: number;
  zones: readonly (readonly [number, number, number, number])[];
  /** asıl nesnenin diskleri: [x, y, yarıçap] — tanjant biriminde */
  subjects: readonly (readonly [number, number, number])[];
  /** disklerin yataydaki daralma oranı (1 = daire) */
  squeeze: number;
};

const v3 = (p: Vec3) => new Vector3(p[0], p[1], p[2]);
const WORLD_UP = new Vector3(0, 1, 0);

/** Her durağın kamerası (durakta dinlenirken): konum, eksenler, görüş açısı ve yasak bölgeleri */
export function stopViews(portrait: boolean): View[] {
  const screen = portrait ? SCREEN.portrait : SCREEN.wide;
  const tanY = Math.tan(((portrait ? world.lens.fovPortrait : world.lens.fov) * Math.PI) / 360);
  const tanX = tanY * screen.aspect;
  const tmp = new Vector3();
  return STOP_ORDER.map((stop) => {
    const c = world.cameras[stop];
    const from = v3(portrait ? c.mobilePosition : c.position);
    const to = v3(portrait ? c.mobileTarget : c.target);
    const fwd = to.clone().sub(from).normalize();
    const right = new Vector3().crossVectors(fwd, WORLD_UP).normalize();
    const up = new Vector3().crossVectors(right, fwd);
    const subjects = SUBJECT[stop].flatMap(([center, radius]) => {
      tmp.set(center[0], center[1], center[2]).sub(from);
      const z = tmp.dot(fwd);
      return z < 0.5 ? [] : [[tmp.dot(right) / z, tmp.dot(up) / z, radius / tmp.length()] as const];
    });
    return { stop, from, to, fwd, right, up, tanX, tanY, zones: screen.zones, subjects, squeeze: screen.squeeze };
  });
}

/** Noktanın bir kameradaki yeri; kameranın arkasında, görüş alanının dışında ya da `reach`ten uzaktaysa null */
export function see(view: View, p: Vector3, tmp: Vector3, reach = REACH): Seen | null {
  tmp.subVectors(p, view.from);
  const z = tmp.dot(view.fwd);
  const dist = tmp.length();
  if (z < 1 || dist > reach) return null;
  const x = tmp.dot(view.right) / z / view.tanX;
  const y = tmp.dot(view.up) / z / view.tanY;
  return Math.abs(x) > 1.4 || Math.abs(y) > 1.4 ? null : [x, y, dist];
}

/**
 * Bu kamerada, ekranın `q` noktasındaki `half` yarıçaplı (tanjant biriminde) bir öğe yasak bir yere
 * (metin bölgesi ya da asıl nesne) biniyor mu?
 */
export function blocked(view: View, q: Seen, half: number): boolean {
  const rx = half / view.tanX;
  const ry = half / view.tanY;
  if (view.zones.some(([x0, y0, x1, y1]) => q[0] + rx > x0 && q[0] - rx < x1 && q[1] + ry > y0 && q[1] - ry < y1)) return true;
  return view.subjects.some(([x, y, r]) => Math.hypot((q[0] * view.tanX - x) / view.squeeze, q[1] * view.tanY - y) < r + half);
}
