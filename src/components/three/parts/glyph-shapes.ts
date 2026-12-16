import { BoxGeometry, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Arka planda süzülen 3B sembollerin geometrileri (bkz. parts/Glyphs.tsx, docs/DECISIONS.md → K24).
 * Her biri MOBVEND'in işinden bir kavramı anlatan, kodla çizilmiş özgün bir biçimdir; hazır ikon seti ya da
 * model dosyası kullanılmaz. Hepsi yaklaşık 1 m boyundadır, +Z'ye bakar ve hiçbirinde yazı/rakam yoktur.
 */
export const GLYPH_KINDS = ["card", "wave", "qr", "shield", "coin", "can", "box", "hex", "wifi", "signal", "pin", "chart"] as const;
export type GlyphKind = (typeof GLYPH_KINDS)[number];

/** Ekseni çevresinde tam tur dönebilenler (hacimli); diğerleri yassıdır, kameraya dönük kalıp hafifçe salınır */
export const GLYPH_SPINS: Record<GlyphKind, boolean> = {
  card: false,
  wave: false,
  qr: false,
  shield: false,
  coin: true,
  can: true,
  box: true,
  hex: true,
  wifi: false,
  signal: false,
  pin: true,
  chart: false,
};

const TAU = Math.PI * 2;

/** Birleştirme için ortak biçim: indekssiz, yalnızca konum + normal */
function plain(g: BufferGeometry) {
  const n = g.index ? g.toNonIndexed() : g;
  n.deleteAttribute("uv");
  return n;
}

function join(...parts: BufferGeometry[]) {
  const merged = mergeGeometries(parts.map(plain));
  parts.forEach((p) => p.dispose());
  if (!merged) throw new Error("Sembol geometrisi birleştirilemedi");
  return merged;
}

/** Biçimi kalınlaştırır (pahlı kenar: kenar ışığı pahta toplanır); z ekseninde ortalar */
function extrude(shape: Shape, depth: number, bevel = 0.014, curve = 10) {
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: curve }).translate(0, 0, -depth / 2);
}

function roundRect(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Halka dilimi (yay bandı) */
function arcBand(inner: number, outer: number, from: number, to: number) {
  const s = new Shape();
  s.absarc(0, 0, outer, from, to, false);
  s.absarc(0, 0, inner, to, from, true);
  s.closePath();
  return s;
}

/** Aynı merkezli üç yay + nokta: `dir` yayların açıldığı yön (radyan) */
function arcs(dir: number, half: number) {
  return join(
    ...[0.3, 0.52, 0.74].map((r) => extrude(arcBand(r - 0.045, r + 0.045, dir - half, dir + half), 0.08, 0.01, 12)),
    new CylinderGeometry(0.08, 0.08, 0.1, 16).rotateX(Math.PI / 2),
  ).translate(-Math.cos(dir) * 0.4, -Math.sin(dir) * 0.4, 0);
}

const BUILDERS: Record<GlyphKind, () => BufferGeometry> = {
  /** Ödeme kartı: yuvarlak köşeli plaka + çip + iki kabartma çizgi */
  card: () =>
    join(
      extrude(roundRect(1.5, 0.95, 0.1), 0.05),
      extrude(roundRect(0.26, 0.2, 0.04), 0.03, 0.006, 4).translate(-0.42, 0.1, 0.045),
      new BoxGeometry(0.5, 0.045, 0.02).translate(-0.3, -0.27, 0.04),
      new BoxGeometry(0.28, 0.045, 0.02).translate(0.2, -0.27, 0.04),
    ),

  /** Temassız ödeme: yana açılan üç dalga */
  wave: () => arcs(0, 0.62),

  /** Karekod: 5×5 modül (gerçek bir kod değildir, okutulamaz) */
  qr: () => {
    const rows = ["11011", "11001", "00100", "11010", "11001"];
    const cells: BufferGeometry[] = [];
    rows.forEach((row, r) =>
      [...row].forEach((on, c) => {
        if (on === "1") cells.push(new BoxGeometry(0.16, 0.16, 0.08).translate((c - 2) * 0.2, (2 - r) * 0.2, 0));
      }),
    );
    return join(...cells);
  },

  /** Güvenli ödeme: kalkan + onay işareti */
  shield: () => {
    const s = new Shape();
    s.moveTo(-0.5, 0.42);
    s.quadraticCurveTo(0, 0.64, 0.5, 0.42);
    s.lineTo(0.5, 0.02);
    s.quadraticCurveTo(0.46, -0.44, 0, -0.66);
    s.quadraticCurveTo(-0.46, -0.44, -0.5, 0.02);
    s.closePath();
    return join(
      extrude(s, 0.1, 0.02, 10),
      new BoxGeometry(0.26, 0.085, 0.04).rotateZ(-Math.PI / 4).translate(-0.13, -0.1, 0.09),
      new BoxGeometry(0.5, 0.085, 0.04).rotateZ(0.915).translate(0.11, 0.005, 0.09),
    );
  },

  /** Madeni para: kabartma halkalı disk (para birimi işareti yok) */
  coin: () =>
    join(
      new CylinderGeometry(0.5, 0.5, 0.07, 40).rotateX(Math.PI / 2),
      new TorusGeometry(0.5, 0.04, 8, 40),
      new TorusGeometry(0.3, 0.02, 6, 32).translate(0, 0, 0.04),
      new TorusGeometry(0.3, 0.02, 6, 32).translate(0, 0, -0.04),
    ),

  /** Otomattaki ürün: içecek kutusu */
  can: () =>
    join(
      new CylinderGeometry(0.27, 0.27, 0.78, 28),
      new CylinderGeometry(0.2, 0.255, 0.05, 28).translate(0, 0.415, 0),
      new TorusGeometry(0.255, 0.022, 6, 28).rotateX(Math.PI / 2).translate(0, 0.39, 0),
      new TorusGeometry(0.255, 0.022, 6, 28).rotateX(Math.PI / 2).translate(0, -0.39, 0),
    ),

  /** Stok: bantlı koli */
  box: () => join(new RoundedBoxGeometry(0.82, 0.82, 0.82, 2, 0.05), new BoxGeometry(0.2, 0.845, 0.845)),

  /** Platform / entegrasyon: altıgen somun */
  hex: () => {
    const s = new Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      if (i === 0) s.moveTo(Math.cos(a) * 0.56, Math.sin(a) * 0.56);
      else s.lineTo(Math.cos(a) * 0.56, Math.sin(a) * 0.56);
    }
    s.closePath();
    const hole = new Path();
    hole.absarc(0, 0, 0.27, 0, TAU, true);
    s.holes.push(hole);
    return extrude(s, 0.18, 0.025, 16);
  },

  /** Telemetri: yukarı açılan üç yay (kablosuz bağlantı) */
  wifi: () => arcs(Math.PI / 2, 0.78),

  /** Sinyal gücü: yükselen dört çubuk */
  signal: () => join(...[0.26, 0.46, 0.68, 0.92].map((h, i) => new RoundedBoxGeometry(0.16, h, 0.14, 2, 0.03).translate((i - 1.5) * 0.25, h / 2 - 0.46, 0))),

  /** Lokasyon: harita iğnesi */
  pin: () => {
    const s = new Shape();
    s.moveTo(0, -0.62);
    s.bezierCurveTo(-0.14, -0.36, -0.4, -0.08, -0.4, 0.2);
    s.absarc(0, 0.2, 0.4, Math.PI, 0, true);
    s.bezierCurveTo(0.4, -0.08, 0.14, -0.36, 0, -0.62);
    const hole = new Path();
    hole.absarc(0, 0.2, 0.15, 0, TAU, true);
    s.holes.push(hole);
    return extrude(s, 0.12, 0.02, 14);
  },

  /** Raporlama: taban çizgisi üstünde üç sütun */
  chart: () =>
    join(
      ...[0.5, 0.95, 0.7].map((h, i) => new RoundedBoxGeometry(0.22, h, 0.22, 2, 0.03).translate((i - 1) * 0.3, h / 2 - 0.47, 0)),
      new BoxGeometry(1.05, 0.04, 0.3).translate(0, -0.5, 0),
    ),
};

export const buildGlyph = (kind: GlyphKind) => BUILDERS[kind]();
