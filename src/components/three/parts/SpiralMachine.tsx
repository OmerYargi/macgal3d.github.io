"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  Curve,
  CylinderGeometry,
  EdgesGeometry,
  Euler,
  InstancedMesh,
  LatheGeometry,
  LineBasicMaterial,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PALETTE } from "../palette";
import { PaymentTerminal } from "./PaymentTerminal";
import { drawMark, getGlowTexture, glowMaterial } from "./shared";

/* ========================================================================== */
/*  Ürünler                                                                    */
/* ========================================================================== */

export type Kind = "bottle" | "can" | "box" | "bag" | "chips";
/** Spiral yarıçapı (gerçek ölçü): ürün spiral halkalarının arasında durur */
const COIL_R: Record<Kind, number> = { bottle: 0.068, can: 0.072, box: 0.1, bag: 0.118, chips: 0.132 };
/** Şerit renkleri (gerçek ürün/marka taklidi yok; yalnızca renk) */
const ROW_COLORS: Record<Kind, readonly string[]> = {
  bottle: ["#7fd3ff", "#ff9f43", "#2ecc71", "#e8eef7", "#ffd34e"],
  can: ["#e84a4a", "#1e90ff", "#c0c8d4", "#2ecc71", "#ff7a45"],
  box: ["#8e6cff", "#ffd34e", "#14b8a6", "#ff9f43", "#5ad1ff"],
  bag: ["#ffd34e", "#e84a4a", "#1e90ff", "#2ecc71", "#ff7a45"],
  chips: ["#ff9f43", "#14b8a6", "#e84a4a", "#8e6cff", "#ffd34e"],
};
const KIND_SCALE: Record<Kind, number> = { bottle: 1, can: 1, box: 1, bag: 1, chips: 1.12 };
/** Ürünün altındaki yumuşak temas gölgesinin boyu [genişlik, derinlik] */
const SHADOW: Record<Kind, readonly [number, number]> = {
  bottle: [0.17, 0.17],
  can: [0.18, 0.18],
  box: [0.28, 0.11],
  bag: [0.32, 0.13],
  chips: [0.36, 0.15],
};

type PartKey = "bottle" | "bottleLabel" | "bottleCap" | "can" | "canTop" | "box" | "boxLabel" | "bag" | "bagLabel" | "bagSeal";
const PART_KEYS: readonly PartKey[] = ["bottle", "bottleLabel", "bottleCap", "can", "canTop", "box", "boxLabel", "bag", "bagLabel", "bagSeal"];
/** Uzaktaki (sade) otomatlarda çizilmeyen küçük parçalar */
const LITE_SKIP = new Set<PartKey>(["bottleCap", "bagSeal"]);
/** Ürünü oluşturan parçalar; `local` ürünün taban merkezine göre konum. `per`/`j`: aynı parçadan kaç tane var */
type Part = { key: PartKey; local: Matrix4; per: number; j: number };
const T = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);
const part = (key: PartKey, local: Matrix4, per = 1, j = 0): Part => ({ key, local, per, j });
const BAG_PARTS = [
  part("bag", T(0, 0.16, 0)),
  part("bagLabel", T(0, 0.175, 0.041)),
  part("bagSeal", T(0, 0.311, 0), 2, 0),
  part("bagSeal", T(0, 0.009, 0), 2, 1),
];
const PARTS: Record<Kind, Part[]> = {
  bottle: [part("bottle", T(0, 0, 0)), part("bottleLabel", T(0, 0.115, 0)), part("bottleCap", T(0, 0.297, 0))],
  can: [part("can", T(0, 0.1, 0)), part("canTop", T(0, 0.206, 0))],
  box: [part("box", T(0, 0.13, 0)), part("boxLabel", T(0, 0.16, 0.0285))],
  bag: BAG_PARTS,
  chips: BAG_PARTS,
};

/* ========================================================================== */
/*  Otomat tanımı (spec): ölçüler, raflar, renkler, davranış                    */
/* ========================================================================== */

export type MachineSpec = {
  /** Gövde ölçüleri (metre). Ön yüz +Z yönüne bakar, taban y=0'dadır. */
  width: number;
  height: number;
  depth: number;
  side: number; // sol duvar kalınlığı
  col: number; // sağdaki kontrol kolonunun genişliği
  top: number; // üst ışıklı pano yüksekliği
  base: number; // alttaki ürün alma bölümü yüksekliği
  back: number; // arka duvar
  /** Raflar alttan üste; aynı tip birden çok rafta olabilir */
  rows: readonly Kind[];
  lanes: number;
  slots: number;
  /** Ürünlerin gerçek boyuta oranı (küçük otomatlarda ürünler sığsın diye) */
  productScale: number;
  /** Camla spiral ön ucu arasındaki boşluk */
  coilFront: number;
  body: string;
  inset: string;
  /** Vitrin kenarı ve yan çizgi ışığı */
  accent: string;
  header: { colors: readonly [string, string, string]; mark: boolean };
  /** Kolondaki parçaların yüksekliği (y) ve ölçeği */
  column: {
    screen?: readonly [y: number, w: number, h: number];
    terminal: readonly [y: number, scale: number];
    keypad?: readonly [y: number, scale: number];
    slot: number;
    coin: number;
  };
  timing?: Timing;
  /** Kritik şerit uyarısı + yeniden dolum (stok durağı) */
  alerts: boolean;
  /** Satış animasyonu (spiral döner, ürün düşer, terminal onay verir) */
  vend: boolean;
  /** Uzaktaki otomatlar için sade çizim: daha az parça, gölge/yansıma yok, tek seferlik yerleşim */
  lite?: boolean;
};
type Timing = { cycle: number; vendStart: number; vendEnd: number; fall: number; refillStart: number; reducedT: number };
const DEFAULT_TIMING: Timing = { cycle: 5.6, vendStart: 0.3, vendEnd: 1.2, fall: 0.8, refillStart: 2.7, reducedT: 2.3 };
const REFILL_STEP = 0.4;
const REFILL_DUR = 0.45;
/** Kritik olacak şeritlerin sırası (rastgele görünsün, her seferinde aynı olsun) */
const CRIT_SEQ = [8, 21, 2, 17, 12, 24, 6, 15, 0, 19];

/** Stok durağındaki büyük kesit otomat */
export const STOCK_SPEC: MachineSpec = {
  width: 3.0,
  height: 3.4,
  depth: 1.25,
  side: 0.1,
  col: 0.66,
  top: 0.4,
  base: 0.66,
  back: 0.06,
  rows: ["bottle", "can", "box", "bag", "chips"],
  lanes: 5,
  slots: 5,
  productScale: 1,
  coilFront: 0.17,
  body: "#16213a",
  inset: "#21304f",
  accent: "#00E4FC",
  header: { colors: ["#062a6e", "#0a5fd8", "#00b8f0"], mark: true },
  column: { screen: [2.62, 0.46, 0.29], terminal: [2.1, 1.25], keypad: [1.64, 1], slot: 1.27, coin: 1.08 },
  alerts: true,
  vend: true,
};

/**
 * Giriş / ödeme / entegrasyon duraklarındaki ana otomat: gerçekçi oranlar, terminal gerçek boyutta
 * ve gerçek yükseklikte (1,32 m) — ödeme durağında telefon buna dokunur.
 * Satış döngüsü ödeme durağının telefon animasyonuyla (3,2 sn) eş zamanlıdır.
 */
export const HERO_SPEC: MachineSpec = {
  width: 1.25,
  height: 2.2,
  depth: 0.85,
  side: 0.05,
  col: 0.34,
  top: 0.28,
  base: 0.44,
  back: 0.04,
  rows: ["bottle", "can", "box", "bag", "chips"],
  lanes: 4,
  slots: 5,
  productScale: 0.65,
  coilFront: 0.12,
  body: "#16213a",
  inset: "#21304f",
  accent: "#00E4FC",
  header: { colors: ["#062a6e", "#0a5fd8", "#00b8f0"], mark: true },
  column: { screen: [1.74, 0.24, 0.15], terminal: [1.32, 1], keypad: [1.0, 0.55], slot: 0.84, coin: 0.72 },
  timing: { cycle: 3.2, vendStart: 1.45, vendEnd: 2.05, fall: 0.65, refillStart: 99, reducedT: 0.5 },
  alerts: false,
  vend: true,
};

/* ========================================================================== */
/*  Türetilmiş yerleşim                                                        */
/* ========================================================================== */

function layoutOf(s: MachineSpec) {
  const X0 = -s.width / 2 + s.side;
  const X1 = s.width / 2 - s.col;
  const Y0 = s.base;
  const Y1 = s.height - s.top;
  const rowH = (Y1 - Y0) / s.rows.length;
  const laneW = (X1 - X0) / s.lanes;
  const zFront = s.depth / 2 - s.coilFront;
  const zBack = -s.depth / 2 + s.back + 0.04;
  const len = zFront - zBack;
  const pitch = len / s.slots;
  const u = Math.max(0.55, s.productScale); // küçük parçaların (ray, etiket, LED) ölçeği
  const trayOff = 0.02 + 0.01 * s.productScale;
  return {
    X0,
    X1,
    Y0,
    Y1,
    winW: X1 - X0,
    winH: Y1 - Y0,
    winCX: (X0 + X1) / 2,
    winCY: (Y0 + Y1) / 2,
    colX: s.width / 2 - s.col / 2,
    rowH,
    laneW,
    zFront,
    zBack,
    len,
    pitch,
    u,
    railZ: zFront + 0.069 * u + 0.0006,
    glassZ: s.depth / 2 - 0.025 * u,
    laneCount: s.rows.length * s.lanes,
    trayY: (row: number) => Y0 + row * rowH + trayOff,
    laneX: (lane: number) => X0 + (lane + 0.5) * laneW,
    slotZ: (k: number) => zFront - (k + 0.5) * pitch,
  };
}

/** Terminalin otomat merkezine göre konumu (ödeme durağı ve veri hatları için) */
export function terminalOf(s: MachineSpec): [number, number, number] {
  const [y, scale] = s.column.terminal;
  return [s.width / 2 - s.col / 2, y, s.depth / 2 + 0.0225 * scale + 0.004];
}
/** Kolonun içindeki kontrol kartının (VMC) konumu — yalnızca röntgen görünümünde görünür */
export function boardOf(s: MachineSpec): [number, number, number] {
  return [s.width / 2 - s.col / 2, s.base + 0.2, -s.depth * 0.12];
}

/** Her parça kümesinde (ör. "bag") her rafın başladığı örnek sırası ve toplam kapasite */
function indexMaps(s: MachineSpec) {
  const cap = Object.fromEntries(PART_KEYS.map((k) => [k, 0])) as Record<PartKey, number>;
  const base = s.rows.map((kind) => {
    const b: Partial<Record<PartKey, number>> = {};
    for (const p of PARTS[kind]) {
      if (b[p.key] !== undefined) continue;
      b[p.key] = cap[p.key];
      cap[p.key] += s.lanes * s.slots * p.per;
    }
    return b;
  });
  // spiral kümeleri: ürün tipi başına bir küme
  const coilCap: Partial<Record<Kind, number>> = {};
  const coilBase = s.rows.map((kind) => {
    const b = coilCap[kind] ?? 0;
    coilCap[kind] = b + s.lanes;
    return b;
  });
  return { base, cap, coilBase, coilCap };
}

/* ========================================================================== */
/*  Geometri ve dokular                                                        */
/* ========================================================================== */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** Z ekseni boyunca uzanan spiral (otomat helezonu) */
class Helix extends Curve<Vector3> {
  r: number;
  len: number;
  turns: number;
  constructor(r: number, len: number, turns: number) {
    super();
    this.r = r;
    this.len = len;
    this.turns = turns;
  }
  getPoint(t: number, target = new Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.r, Math.sin(a) * this.r, -t * this.len);
  }
}

/** Şişkin cips/atıştırmalık paketi: kutu geometrisinin ön ve arka yüzü ortadan şişirilir */
function makePillow(w: number, h: number, d: number) {
  const g = new BoxGeometry(w, h, d, 12, 14, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    const fx = 1 - Math.pow(Math.abs(x), 3);
    const fy = Math.max(0, 1 - Math.pow(Math.abs(y), 2.2));
    const puff = Math.max(0, fx * fy);
    p.setZ(i, Math.sign(p.getZ(i)) * (d / 2) * (0.1 + 0.9 * puff));
    p.setX(i, p.getX(i) * (0.93 + 0.07 * fy));
  }
  g.computeVertexNormals();
  return g;
}

/** Ürün geometrileri tüm otomatlarda ortaktır (bir kez üretilir) */
let productGeo: Record<PartKey, import("three").BufferGeometry> | null = null;
function getProductGeometry() {
  if (productGeo) return productGeo;
  productGeo = {
    bottle: new LatheGeometry(
      [
        [0, 0],
        [0.04, 0],
        [0.05, 0.008],
        [0.052, 0.03],
        [0.052, 0.18],
        [0.046, 0.21],
        [0.028, 0.245],
        [0.02, 0.26],
        [0.02, 0.284],
        [0, 0.284],
      ].map(([x, y]) => new Vector2(x, y)),
      24,
    ),
    bottleLabel: new CylinderGeometry(0.0535, 0.0535, 0.085, 24, 1, true),
    bottleCap: new CylinderGeometry(0.021, 0.021, 0.026, 16),
    can: new CylinderGeometry(0.058, 0.058, 0.2, 28),
    canTop: new CylinderGeometry(0.05, 0.058, 0.014, 28),
    box: new RoundedBoxGeometry(0.19, 0.26, 0.055, 2, 0.008),
    boxLabel: new PlaneGeometry(0.13, 0.1),
    bag: makePillow(0.24, 0.3, 0.075),
    bagLabel: new PlaneGeometry(0.13, 0.11),
    bagSeal: new BoxGeometry(0.238, 0.022, 0.012),
  };
  return productGeo;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}
function toTexture(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const texCache = new Map<string, CanvasTexture>();
function cached(key: string, make: () => CanvasTexture) {
  let t = texCache.get(key);
  if (!t) {
    t = make();
    texCache.set(key, t);
  }
  return t;
}

/** Üst ışıklı pano: gradyan + (MOBVEND otomatlarında) M işareti; metin yok */
function makeHeaderTexture(colors: readonly [string, string, string], mark: boolean, aspect: number) {
  const h = 120;
  const [c, ctx] = canvas(Math.round(h * aspect), h);
  const g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.5, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 2;
  for (let x = mark ? 380 : 40; x < c.width + 60; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 60, c.height);
    ctx.stroke();
  }
  const gloss = ctx.createLinearGradient(0, 0, 0, c.height);
  gloss.addColorStop(0, "rgba(255,255,255,0.22)");
  gloss.addColorStop(0.5, "rgba(255,255,255,0)");
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillRect(0, c.height - 6, c.width, 6);
  if (mark) drawMark(ctx, 48, 24, 66, "#ffffff");
  return toTexture(c);
}

/** Vitrin arka duvarı: her rafın üstünde aydınlatılmış, aşağı doğru kararan bant */
function makeBackTexture(rows: number) {
  const [c, ctx] = canvas(64, 128 * rows);
  const band = c.height / rows;
  for (let b = 0; b < rows; b++) {
    const y = b * band;
    const g = ctx.createLinearGradient(0, y, 0, y + band);
    g.addColorStop(0, "#3a8cf0");
    g.addColorStop(0.07, "#1a55b0");
    g.addColorStop(0.55, "#0b2559");
    g.addColorStop(1, "#06112b");
    ctx.fillStyle = g;
    ctx.fillRect(0, y, c.width, band);
    ctx.fillStyle = "#a9e2ff";
    ctx.fillRect(0, y, c.width, 3);
  }
  const v = ctx.createLinearGradient(0, 0, c.width, 0);
  v.addColorStop(0, "rgba(0,0,0,0.45)");
  v.addColorStop(0.2, "rgba(0,0,0,0)");
  v.addColorStop(0.8, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, c.width, c.height);
  return toTexture(c);
}

/** Camdaki çapraz yansıma şeritleri (toplamsal karışımla çizilir) */
function makeStreakTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.translate(128, 128);
  ctx.rotate(-0.55);
  const band = (x: number, w: number, a: number) => {
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - w / 2, -300, w, 600);
  };
  band(-40, 70, 0.045);
  band(30, 16, 0.07);
  band(90, 40, 0.025);
  return toTexture(c);
}

/**
 * Ürün etiketi: yuvarlatılmış zemin, amblem dairesi ve soyut çizgiler (metin/marka yok).
 * Gri tonlarla çizilir; örnek rengiyle (ürünün açık tonu) boyanır.
 */
function makeLabelTexture() {
  const [c, ctx] = canvas(128, 128);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(6, 10, 116, 108, 18);
  ctx.fill();
  ctx.fillStyle = "#8c8c8c";
  ctx.beginPath();
  ctx.arc(64, 50, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(64, 50, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a6a6a6";
  ctx.fillRect(26, 86, 76, 8);
  ctx.fillStyle = "#c4c4c4";
  ctx.fillRect(38, 100, 52, 6);
  return toTexture(c);
}

/** Kolondaki ekran: şeritlerin anlık doluluk çubukları (rakam/metin yok) */
function drawStatus(ctx: CanvasRenderingContext2D, levels: readonly number[], rows: number, lanes: number, slots: number, blink: boolean) {
  const { width: w, height: h } = ctx.canvas;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b1a3d");
  bg.addColorStop(1, "#050b1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawMark(ctx, 14, 12, 16);
  ctx.fillStyle = "rgba(169,184,214,0.35)";
  ctx.fillRect(48, 18, 70, 5);
  const gx = 14;
  const gy = 42;
  const cw = (w - 28) / lanes;
  const ch = (h - gy - 10) / rows;
  for (let row = 0; row < rows; row++) {
    for (let lane = 0; lane < lanes; lane++) {
      const lv = levels[row * lanes + lane];
      const x = gx + lane * cw + 4;
      const y = gy + (rows - 1 - row) * ch + ch / 2 - 4; // ekranda üst satır = en üst raf
      const bw = cw - 10;
      ctx.fillStyle = "rgba(169,184,214,0.18)";
      ctx.fillRect(x, y, bw, 8);
      ctx.fillStyle = lv <= 1 ? (blink ? "#ff3d6e" : "#7a1a33") : lv === 2 ? "#ffb020" : "#00d8f5";
      ctx.fillRect(x, y, Math.max(3, (bw * lv) / slots), 8);
    }
  }
}

/* ========================================================================== */
/*  Bileşen                                                                    */
/* ========================================================================== */

type Props = {
  spec?: MachineSpec;
  /** 0–1: durağa yakınlık (iç aydınlatma bununla artar) */
  getWeight?: () => number;
  /** 0–1: satış animasyonu yalnızca bu değer yüksekken başlar (ör. ödeme durağına yakınlık) */
  getActivity?: () => number;
  /** 0–1: gövde saydamlaşır, kenar çizgileri ve kontrol kartı görünür (entegrasyon durağı) */
  getXray?: () => number;
  /** Hareketi azalt: animasyon durur, sabit bir an gösterilir */
  reduced?: boolean;
} & ThreeElements["group"];

/**
 * Spiralli otomat: raflar × helezonlar, her rafta farklı ürün tipi, ödeme terminali ve kontrol kolonu.
 * - `spec.vend`: bir şeritten satış yapılır (spiral bir tur döner, öndeki ürün düşer, terminal onay verir)
 * - `spec.alerts`: kritik şerit pembe yanıp söner ve ardından arkadan öne doğru yeniden dolar;
 *   kolondaki ekran tüm şeritlerin doluluğunu anlık gösterir
 */
export function SpiralMachine({ spec = STOCK_SPEC, getWeight, getActivity, getXray, reduced = false, ...props }: Props) {
  const S = spec;
  const L = useMemo(() => layoutOf(S), [S]);
  const maps = useMemo(() => indexMaps(S), [S]);
  const lite = !!S.lite;
  const timing = S.timing ?? DEFAULT_TIMING;
  const animate = S.vend || S.alerts;

  // Örnekli (instanced) ağ kayıt defteri: ref geri çağrılarıyla doldurulur, yalnızca efekt/kare döngüsünde okunur
  const meshes = useMemo<Record<string, InstancedMesh | null>>(() => ({}), []);
  const reg = (key: string) => (el: InstancedMesh | null) => {
    meshes[key] = el;
  };
  const flash = useRef(0);
  const critHalo = useRef<Mesh>(null);

  const state = useRef({
    cycle: -1,
    crit: -1,
    vend: -1,
    levels: Array.from({ length: L.laneCount }, (_, i) => 3 + ((i * 7 + 3) % 3)),
    shown: "",
    placed: false,
  });

  const geo = useMemo(() => {
    const coils: Partial<Record<Kind, TubeGeometry>> = {};
    for (const kind of new Set(S.rows)) {
      coils[kind] = new TubeGeometry(
        new Helix(COIL_R[kind] * S.productScale, L.len, S.slots),
        S.slots * 28,
        0.0055 * Math.max(0.7, S.productScale),
        6,
        false,
      );
    }
    return {
      product: getProductGeometry(),
      coils,
      led: new CircleGeometry(0.011 * L.u, 16),
      tag: new PlaneGeometry(0.11 * L.u, 0.026 * L.u),
      key: new RoundedBoxGeometry(0.075, 0.052, 0.02, 2, 0.008),
      shadow: new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      edges: new EdgesGeometry(new BoxGeometry(S.width, S.height, S.depth)),
    };
  }, [S, L]);

  const headerW = S.width - 0.12;
  const headerH = S.top - 0.1 * L.u;
  const tex = useMemo(() => {
    const [sc, sctx] = canvas(256, 160);
    return {
      header: cached(`h:${S.header.colors.join()}:${S.header.mark}:${(headerW / headerH).toFixed(2)}`, () =>
        makeHeaderTexture(S.header.colors, S.header.mark, headerW / headerH),
      ),
      back: cached(`b:${S.rows.length}`, () => makeBackTexture(S.rows.length)),
      streak: cached("streak", makeStreakTexture),
      label: cached("label", makeLabelTexture),
      status: toTexture(sc),
      statusCtx: sctx,
    };
  }, [S, headerW, headerH]);

  const m = useMemo(() => {
    const xray = !!getXray;
    return {
      body: new MeshStandardMaterial({ color: S.body, metalness: 0.55, roughness: 0.36, envMapIntensity: 1.25, transparent: xray }),
      inset: new MeshStandardMaterial({ color: S.inset, metalness: 0.45, roughness: 0.42, envMapIntensity: 1.1, transparent: xray }),
      tray: new MeshStandardMaterial({ color: "#8a9bbb", metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 }),
      rail: new MeshStandardMaterial({ color: "#0b1428", metalness: 0.3, roughness: 0.5 }),
      coil: new MeshStandardMaterial({ color: "#dfe8f6", metalness: 1, roughness: 0.16, envMapIntensity: 1.8 }),
      bottle: new MeshStandardMaterial({ roughness: 0.08, metalness: 0, envMapIntensity: 1.6 }),
      can: new MeshStandardMaterial({ roughness: 0.26, metalness: 0.75, envMapIntensity: 1.4 }),
      canTop: new MeshStandardMaterial({ color: "#d9e1ec", roughness: 0.25, metalness: 0.9, envMapIntensity: 1.4 }),
      pack: new MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 }),
      foil: new MeshStandardMaterial({ roughness: 0.26, metalness: 0.4, envMapIntensity: 1.4 }),
      label: new MeshStandardMaterial({ map: tex.label, alphaTest: 0.5, roughness: 0.55, metalness: 0 }),
      cap: new MeshStandardMaterial({ roughness: 0.4 }),
      key: new MeshStandardMaterial({ color: "#24324f", metalness: 0.4, roughness: 0.4, emissive: "#0b3a66", emissiveIntensity: 0.5 }),
      glass: new MeshStandardMaterial({
        color: "#cfeeff",
        roughness: 0.04,
        metalness: 0.1,
        transparent: true,
        opacity: 0.08,
        envMapIntensity: 2.2,
        depthWrite: false,
      }),
      streak: new MeshBasicMaterial({ map: tex.streak, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
      back: new MeshBasicMaterial({ map: tex.back, toneMapped: false }),
      header: new MeshBasicMaterial({ map: tex.header, toneMapped: false }),
      screen: new MeshBasicMaterial({ map: tex.status, toneMapped: false }),
      ledStrip: glowMaterial("#bfeaff", 1.7),
      edge: glowMaterial(S.accent, 1.5),
      led: new MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
      tag: new MeshBasicMaterial({ color: "#7f95b8" }),
      shadow: new MeshBasicMaterial({ color: "#000000", alphaMap: getGlowTexture(), transparent: true, opacity: 0.75, depthWrite: false }),
      bay: new MeshStandardMaterial({ color: "#03070f", roughness: 0.9 }),
      flap: new MeshStandardMaterial({ color: "#0d1830", metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.8, envMapIntensity: 1.5 }),
      critHalo: new MeshBasicMaterial({
        map: getGlowTexture(),
        color: PALETTE.alert.clone().multiplyScalar(1.6),
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      xrayEdges: new LineBasicMaterial({ color: PALETTE.cyan.clone().multiplyScalar(1.6), transparent: true, opacity: 0, toneMapped: false }),
      pcb: new MeshStandardMaterial({ color: "#0c3b3a", roughness: 0.5, metalness: 0.2, emissive: "#06302c", emissiveIntensity: 0.6 }),
      chip: new MeshStandardMaterial({ color: "#101318", roughness: 0.4, metalness: 0.5 }),
    };
    // getXray yalnızca varlığıyla (saydam malzeme gerekip gerekmediği) önemlidir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S, tex]);

  // Sabit örnekler: renkler, fiyat etiketleri, tuşlar
  useLayoutEffect(() => {
    const c = new Color();
    const white = new Color("#ffffff");
    S.rows.forEach((kind, row) => {
      for (let lane = 0; lane < S.lanes; lane++) {
        const base = new Color(ROW_COLORS[kind][(lane + row * 2) % ROW_COLORS[kind].length]);
        const label = base.clone().lerp(white, 0.7);
        for (let k = 0; k < S.slots; k++) {
          for (const p of PARTS[kind]) {
            const mesh = meshes[p.key];
            if (!mesh || p.key === "canTop") continue;
            const isLabel = p.key.endsWith("Label");
            const isCap = p.key === "bottleCap";
            c.copy(isLabel ? label : isCap ? (lane % 2 ? white : base) : base);
            mesh.setColorAt((maps.base[row][p.key] ?? 0) + (lane * S.slots + k) * p.per + p.j, c);
          }
        }
      }
    });
    for (const key of PART_KEYS) {
      const mesh = meshes[key];
      if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    // fiyat etiketleri
    const o = new Matrix4();
    for (let i = 0; i < L.laneCount; i++) {
      const row = Math.floor(i / S.lanes);
      const lane = i % S.lanes;
      o.makeTranslation(L.laneX(lane) - 0.065 * L.u, L.trayY(row) - 0.018 * L.u, L.railZ);
      meshes.tag?.setMatrixAt(i, o);
    }
    if (meshes.tag) meshes.tag.instanceMatrix.needsUpdate = true;
    // tuş takımı 3 × 4
    if (S.column.keypad) {
      const [ky, ks] = S.column.keypad;
      const sc = new Vector3(ks, ks, ks);
      const q = new Quaternion();
      for (let i = 0; i < 12; i++) {
        const p = new Vector3(L.colX + ((i % 3) - 1) * 0.095 * ks, ky - Math.floor(i / 3) * 0.072 * ks, S.depth / 2 + 0.012 * ks);
        o.compose(p, q, sc);
        meshes.key?.setMatrixAt(i, o);
      }
      if (meshes.key) meshes.key.instanceMatrix.needsUpdate = true;
    }
  }, [S, L, maps, meshes]);

  // Kare başına yeniden kullanılan nesneler
  const tmp = useMemo(
    () => ({ M: new Matrix4(), P: new Matrix4(), q: new Quaternion(), e: new Euler(), v: new Vector3(), s: new Vector3(), c: new Color() }),
    [],
  );

  useFrame((frame) => {
    const st = state.current;

    // Röntgen: gövde saydamlaşır, kenarlar ve kontrol kartı görünür
    if (getXray) {
      const x = getXray();
      const op = 1 - 0.88 * x;
      m.body.opacity = op;
      m.inset.opacity = op;
      m.body.depthWrite = x < 0.05;
      m.inset.depthWrite = x < 0.05;
      m.xrayEdges.opacity = 0.9 * x;
    }
    // Hareketsiz otomatlar yalnızca bir kez yerleştirilir
    if (!animate && st.placed) return;
    st.placed = true;

    const w = getWeight ? getWeight() : 1;
    const time = reduced ? timing.reducedT : frame.clock.elapsedTime;
    const cycle = Math.floor(time / timing.cycle);
    const t = time - cycle * timing.cycle;
    const N = L.laneCount;

    // Yeni döngü: önceki kritik şerit doldu, satılan şeritten bir ürün eksildi; yeni kritik + satış seç
    if (cycle !== st.cycle) {
      if (st.cycle >= 0) {
        if (st.crit >= 0) st.levels[st.crit] = S.slots;
        if (st.vend >= 0 && S.alerts) st.levels[st.vend] = Math.max(2, st.levels[st.vend] - 1);
      }
      st.crit = S.alerts ? CRIT_SEQ[((cycle % CRIT_SEQ.length) + CRIT_SEQ.length) % CRIT_SEQ.length] % N : -1;
      if (st.crit >= 0) st.levels[st.crit] = 1;
      st.vend = -1;
      if (S.vend && (getActivity ? getActivity() : 1) > 0.35) {
        let best = -1;
        for (let i = 0; i < N; i++) {
          const j = (i + cycle * 7) % N;
          if (j !== st.crit && (best < 0 || st.levels[j] > st.levels[best])) best = j;
        }
        st.vend = best;
      }
      st.cycle = cycle;
    }

    const { M, P, q, e, v, s } = tmp;
    const shadows = meshes.shadow;
    const write = (row: number, lane: number, k: number, x: number, y: number, z: number, rx: number, scale: number, onTray = true) => {
      const kind = S.rows[row];
      const ks = scale * KIND_SCALE[kind] * S.productScale;
      // temas gölgesi: yalnızca ürün raftayken
      if (shadows) {
        const sh = SHADOW[kind];
        const shs = onTray ? ks : 0;
        v.set(x, L.trayY(row) + 0.002, z);
        q.identity();
        s.set(Math.max(1e-4, sh[0] * shs), 1, Math.max(1e-4, sh[1] * shs));
        M.compose(v, q, s);
        shadows.setMatrixAt(row * S.lanes * S.slots + lane * S.slots + k, M);
      }
      e.set(rx, 0, 0);
      q.setFromEuler(e);
      v.set(x, y, z);
      s.setScalar(Math.max(1e-4, ks));
      M.compose(v, q, s);
      for (const p of PARTS[kind]) {
        const mesh = meshes[p.key];
        if (!mesh) continue;
        P.multiplyMatrices(M, p.local);
        mesh.setMatrixAt((maps.base[row][p.key] ?? 0) + (lane * S.slots + k) * p.per + p.j, P);
      }
    };

    const { vendStart, vendEnd, fall, refillStart } = timing;
    const vp = easeInOut(clamp01((t - vendStart) / (vendEnd - vendStart)));
    const fallT = t - vendEnd;
    const shown: number[] = [];

    for (let i = 0; i < N; i++) {
      const row = Math.floor(i / S.lanes);
      const lane = i % S.lanes;
      const kind = S.rows[row];
      const x = L.laneX(lane);
      const y = L.trayY(row);
      const level = st.levels[i];
      let angle = 0;
      let display = level;

      if (i === st.vend) {
        if (t < vendEnd) {
          angle = -vp * Math.PI * 2;
          for (let k = 0; k < S.slots; k++) write(row, lane, k, x, y, L.slotZ(k) + vp * L.pitch, 0, k < level ? 1 : 0);
        } else {
          display = level - 1;
          for (let k = 0; k < S.slots; k++) write(row, lane, k, x, y, L.slotZ(k), 0, k < level - 1 ? 1 : 0);
          // öndeki ürün düşüyor (son örnek yuvası kullanılır)
          const ft = Math.min(fallT, fall);
          const fy = y - 4.9 * ft * ft;
          const visible = fallT < fall && fy > S.base - 0.12;
          write(row, lane, level - 1, x, fy, L.slotZ(0) + L.pitch + 0.04 * ft, 2.6 * ft, visible ? 1 : 0, false);
        }
      } else if (i === st.crit) {
        display = 1;
        write(row, lane, 0, x, y, L.slotZ(0), 0, 1);
        for (let k = 1; k < S.slots; k++) {
          const start = refillStart + (S.slots - 1 - k) * REFILL_STEP; // önce en arkadaki
          const p = clamp01((t - start) / REFILL_DUR);
          const pe = easeOut(p);
          if (p >= 1) display++;
          write(row, lane, k, x, y + (1 - pe) * 0.14 * S.productScale, L.slotZ(k), 0, p > 0 ? 0.6 + 0.4 * pe : 0);
        }
      } else {
        for (let k = 0; k < S.slots; k++) write(row, lane, k, x, y, L.slotZ(k), 0, k < level ? 1 : 0);
      }
      shown.push(display);

      // spiral
      const coil = meshes[`coil:${kind}`];
      if (coil) {
        e.set(0, 0, angle);
        q.setFromEuler(e);
        v.set(x, y + COIL_R[kind] * S.productScale, L.zFront);
        s.setScalar(1);
        M.compose(v, q, s);
        coil.setMatrixAt(maps.coilBase[row] + lane, M);
      }

      // durum LED'i: dolu = camgöbeği, azalıyor = amber, kritik = pembe yanıp söner
      const blinkOn = reduced || Math.sin(time * 18) > -0.2;
      if (display <= 1) tmp.c.copy(PALETTE.alert).multiplyScalar(blinkOn ? 2.6 : 0.5);
      else if (display === 2) tmp.c.set("#ffb020").multiplyScalar(1.8);
      else tmp.c.copy(PALETTE.cyan).multiplyScalar(1.8);
      meshes.led?.setColorAt(i, tmp.c);
      M.makeTranslation(x + 0.1 * L.u, y - 0.018 * L.u, L.railZ);
      meshes.led?.setMatrixAt(i, M);
    }

    for (const [key, mesh] of Object.entries(meshes)) {
      if (!mesh || key === "tag" || key === "key") continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (key === "led" && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // kritik şeridin arkasındaki pembe parıltı
    if (critHalo.current && st.crit >= 0) {
      const row = Math.floor(st.crit / S.lanes);
      critHalo.current.position.set(L.laneX(st.crit % S.lanes), L.trayY(row) + 0.17 * S.productScale, L.zFront - 0.35 * S.productScale);
      const critOn = shown[st.crit] <= 1;
      const pulse = reduced ? 1 : 0.6 + 0.4 * Math.sin(time * 9);
      m.critHalo.opacity = critOn ? 0.55 * pulse * (0.3 + 0.7 * w) : 0;
    }

    // terminal: satış sırasında "ödeme onaylandı" (yumuşak açılıp kapanır)
    const f0 = vendStart - 0.3;
    const f1 = vendEnd + 0.5;
    flash.current = st.vend >= 0 && t > f0 && t < f1 ? Math.min(1, (t - f0) / 0.15, (f1 - t) / 0.3) : 0;

    // iç aydınlatma durağa yaklaştıkça açılır
    m.back.color.setScalar(0.45 + 0.55 * w);

    // kolondaki ekran yalnızca değişince yeniden çizilir
    if (S.column.screen) {
      const blink = reduced || !S.alerts || Math.sin(time * 9) > 0;
      const key = shown.join("") + (blink ? "1" : "0");
      if (key !== st.shown) {
        drawStatus(tex.statusCtx, shown, S.rows.length, S.lanes, S.slots, blink);
        tex.status.needsUpdate = true;
        st.shown = key;
      }
    }
  });

  const { X0, X1, Y0, Y1, winW, winH, winCX, winCY, colX, u } = L;
  const W = S.width;
  const H = S.height;
  const D = S.depth;
  const r = Math.min(0.035, S.side * 0.6);
  const prod = (key: PartKey, material: MeshStandardMaterial) =>
    maps.cap[key] > 0 && !(lite && LITE_SKIP.has(key)) ? (
      <instancedMesh key={key} ref={reg(key)} args={[geo.product[key], material, maps.cap[key]]} frustumCulled={false} />
    ) : null;
  const term = terminalOf(S);
  const board = boardOf(S);
  const bayH = S.base * 0.36;
  const bayY = S.base * 0.55;

  return (
    <group {...props}>
      {/* ---------------------------------------------------------- gövde */}
      <RoundedBox args={[S.side, H, D]} radius={r} smoothness={3} position={[-W / 2 + S.side / 2, H / 2, 0]} material={m.body} />
      <RoundedBox args={[S.col, H, D]} radius={0.035} smoothness={3} position={[colX, H / 2, 0]} material={m.body} />
      <RoundedBox args={[winW + 0.04, S.top, D]} radius={0.03} smoothness={3} position={[winCX, H - S.top / 2, 0]} material={m.body} />
      <RoundedBox args={[winW + 0.04, S.base, D]} radius={0.03} smoothness={3} position={[winCX, S.base / 2, 0]} material={m.body} />
      <mesh position={[winCX, H / 2, -D / 2 + S.back / 2]} material={m.body}>
        <boxGeometry args={[winW + 0.04, H - 0.02, S.back]} />
      </mesh>
      {/* sol yan yüz: iç panel + ön kenarda ışık çizgisi */}
      <mesh position={[-W / 2 - 0.002, H / 2 + 0.05 * u, -0.04 * u]} rotation-y={-Math.PI / 2} material={m.inset}>
        <planeGeometry args={[D - 0.3 * u, H - 0.7 * u]} />
      </mesh>
      <mesh position={[-W / 2 - 0.004, H / 2, D / 2 - 0.08 * u]} material={m.edge}>
        <boxGeometry args={[0.006, H - 0.4 * u, 0.012]} />
      </mesh>
      {/* ayak / zemin ışığı */}
      <mesh position={[0, 0.035, 0]} material={m.rail}>
        <boxGeometry args={[W - 0.06, 0.07, D - 0.06]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, D / 2 + 0.06]} material={m.edge}>
        <planeGeometry args={[W * 0.92, 0.012]} />
      </mesh>

      {/* ---------------------------------------------------------- üst ışıklı pano */}
      <mesh position={[0, H - S.top / 2, D / 2 + 0.003]} material={m.header}>
        <planeGeometry args={[headerW, headerH]} />
      </mesh>

      {/* ---------------------------------------------------------- vitrin içi */}
      <mesh position={[winCX, winCY, -D / 2 + S.back + 0.002]} material={m.back}>
        <planeGeometry args={[winW, winH]} />
      </mesh>
      {[X0 + 0.014 * u, X1 - 0.014 * u].map((x) => (
        <mesh key={x} position={[x, winCY, L.zFront + 0.04 * u]} material={m.ledStrip}>
          <boxGeometry args={[0.01 * u, winH - 0.02, 0.01 * u]} />
        </mesh>
      ))}
      {S.rows.map((kind, row) => (
        <group key={row} position={[winCX, L.trayY(row), 0]}>
          <mesh position={[0, -0.007, (L.zFront + L.zBack) / 2 + 0.02 * u]} material={m.tray}>
            <boxGeometry args={[winW, 0.014, L.len + 0.06 * u]} />
          </mesh>
          <mesh position={[0, -0.018 * u, L.zFront + 0.058 * u]} material={m.rail}>
            <boxGeometry args={[winW, 0.05 * u, 0.022 * u]} />
          </mesh>
        </group>
      ))}
      {(Object.keys(geo.coils) as Kind[]).map((kind) => (
        <instancedMesh key={kind} ref={reg(`coil:${kind}`)} args={[geo.coils[kind]!, m.coil, maps.coilCap[kind]!]} frustumCulled={false} />
      ))}
      <instancedMesh ref={reg("tag")} args={[geo.tag, m.tag, L.laneCount]} frustumCulled={false} />
      <instancedMesh ref={reg("led")} args={[geo.led, m.led, L.laneCount]} frustumCulled={false} />
      {!lite && (
        <instancedMesh ref={reg("shadow")} args={[geo.shadow, m.shadow, L.laneCount * S.slots]} frustumCulled={false} renderOrder={1} />
      )}

      {/* ürünler */}
      {prod("bottle", m.bottle)}
      {prod("bottleLabel", m.label)}
      {prod("bottleCap", m.cap)}
      {prod("can", m.can)}
      {prod("canTop", m.canTop)}
      {prod("box", m.pack)}
      {prod("boxLabel", m.label)}
      {prod("bag", m.foil)}
      {prod("bagLabel", m.label)}
      {prod("bagSeal", m.foil)}

      {S.alerts && (
        <mesh ref={critHalo} material={m.critHalo}>
          <planeGeometry args={[0.75 * S.productScale, 0.6 * S.productScale]} />
        </mesh>
      )}

      {/* cam + yansımalar + açıklığın ışıklı kenarı */}
      <mesh position={[winCX, winCY, L.glassZ]} material={m.glass}>
        <planeGeometry args={[winW, winH]} />
      </mesh>
      {!lite && (
        <mesh position={[winCX, winCY, L.glassZ + 0.002]} material={m.streak}>
          <planeGeometry args={[winW, winH]} />
        </mesh>
      )}
      {[
        [winCX, Y1, winW + 0.008, 0.008],
        [winCX, Y0, winW + 0.008, 0.008],
        [X0, winCY, 0.008, winH],
        [X1, winCY, 0.008, winH],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, D / 2 + 0.004]} material={m.edge}>
          <boxGeometry args={[w, h, 0.008]} />
        </mesh>
      ))}

      {/* ---------------------------------------------------------- kontrol kolonu */}
      <mesh position={[colX, winCY, D / 2 + 0.002]} material={m.inset}>
        <planeGeometry args={[S.col - 0.1 * u, winH]} />
      </mesh>
      {S.column.screen && (
        <>
          <RoundedBox
            args={[S.column.screen[1] + 0.04 * u, S.column.screen[2] + 0.04 * u, 0.016]}
            radius={0.012 * u}
            smoothness={2}
            position={[colX, S.column.screen[0], D / 2 + 0.01]}
            material={m.rail}
          />
          <mesh position={[colX, S.column.screen[0], D / 2 + 0.0185]} material={m.screen}>
            <planeGeometry args={[S.column.screen[1], S.column.screen[2]]} />
          </mesh>
        </>
      )}
      <PaymentTerminal position={term} scale={S.column.terminal[1]} getFlash={() => flash.current} />
      {S.column.keypad && !lite && <instancedMesh ref={reg("key")} args={[geo.key, m.key, 12]} frustumCulled={false} />}
      <mesh position={[colX, S.column.slot, D / 2 + 0.006]} material={m.edge}>
        <boxGeometry args={[0.16 * u, 0.006, 0.006]} />
      </mesh>
      <mesh position={[colX, S.column.coin, D / 2 + 0.003]} material={m.bay}>
        <planeGeometry args={[0.12 * u, 0.08 * u]} />
      </mesh>

      {/* ---------------------------------------------------------- ürün alma haznesi */}
      <mesh position={[winCX, bayY, D / 2 + 0.002]} material={m.bay}>
        <planeGeometry args={[winW * 0.72, bayH]} />
      </mesh>
      <mesh position={[winCX, bayY, D / 2 + 0.012]} rotation-x={-0.08} material={m.flap}>
        <planeGeometry args={[winW * 0.72, bayH]} />
      </mesh>
      <mesh position={[winCX, bayY + bayH / 2 + 0.005, D / 2 + 0.008]} material={m.edge}>
        <boxGeometry args={[winW * 0.72, 0.006, 0.006]} />
      </mesh>

      {/* ---------------------------------------------------------- röntgen: kenarlar + kontrol kartı */}
      {getXray && (
        <>
          <lineSegments geometry={geo.edges} material={m.xrayEdges} position={[0, H / 2, 0]} />
          <group position={board}>
            <mesh material={m.pcb}>
              <boxGeometry args={[S.col * 0.7, 0.3, 0.008]} />
            </mesh>
            {[
              [-0.05, 0.07, 0.07, 0.05],
              [0.06, 0.06, 0.05, 0.05],
              [-0.03, -0.06, 0.1, 0.04],
            ].map(([x, y, w, h], i) => (
              <mesh key={i} position={[x * (S.col / 0.34), y, 0.01]} material={m.chip}>
                <boxGeometry args={[w, h, 0.012]} />
              </mesh>
            ))}
            {[0.11, 0, -0.11].map((y) => (
              <mesh key={y} position={[0, y, 0.006]} material={m.edge}>
                <boxGeometry args={[S.col * 0.6, 0.004, 0.003]} />
              </mesh>
            ))}
          </group>
        </>
      )}
    </group>
  );
}
