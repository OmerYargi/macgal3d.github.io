"use client";

import { AdditiveBlending, CanvasTexture, Color, MeshBasicMaterial, type ColorRepresentation } from "three";
import { MARK_STROKE, MARK_STROKES, MARK_VIEWBOX } from "@/lib/brand-mark";
import { PALETTE } from "../palette";

function radialTexture(stops: readonly [number, number][]) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, alpha] of stops) g.addColorStop(at, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

/** Tek seferlik üretilen radyal leke dokusu (raf içi küçük gölgeler, uyarı lekesi). 64x64, ~0 KB. */
let glowTex: CanvasTexture | null = null;
export function getGlowTexture() {
  glowTex ??= radialTexture([
    [0, 1],
    [0.35, 0.35],
    [1, 0],
  ]);
  return glowTex;
}

/** Zemin temas gölgesi dokusu: ortada dolgun, kenara doğru uzun ve yumuşak geçiş */
let shadowTex: CanvasTexture | null = null;
export function getShadowTexture() {
  shadowTex ??= radialTexture([
    [0, 1],
    [0.3, 0.72],
    [0.6, 0.26],
    [0.85, 0.05],
    [1, 0],
  ]);
  return shadowTex;
}

/**
 * Düz (ışıktan etkilenmeyen) renk malzemesi: veri hatları, ince çizgiler, ekran dolguları.
 * `boost` > 1 rengi HDR aralığına taşır: ışıma (Effects) açıkken o yüzey yumuşakça taşar,
 * kapalıyken renk yalnızca bir kademe açılır.
 */
export function flatMaterial(color: ColorRepresentation, opacity = 1, boost = 1) {
  return new MeshBasicMaterial({
    color: new Color(color).multiplyScalar(boost),
    toneMapped: false,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
}

/**
 * Zemindeki ışık havuzu malzemesi. Karanlık sahnede gölge görünmez; nesneyi zemine bağlayan şey,
 * altına düşen soluk, yumuşak kenarlı ışıktır (sahne ışığının zemindeki izi). Gölge haritası
 * (shadow map) kullanılmaz: her nesnenin altına tek bir saydam düzlem konur — telefonda da bedavaya yakındır.
 */
export function shadowMaterial(opacity = 0.3) {
  return new MeshBasicMaterial({
    color: PALETTE.pool,
    map: getShadowTexture(),
    transparent: true,
    opacity: opacity * 0.4,
    depthWrite: false,
    toneMapped: false,
    blending: AdditiveBlending,
  });
}

/** Basit sözde-rastgele (her yüklemede aynı sahne için tohumlu) */
export function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * MOBVEND "M" işaretini bir 2D tuvale çizer (ekran ve pano dokuları için).
 * (x, y) işaretin sol üst köşesi, `height` piksel cinsinden yüksekliği; `mono` verilirse tek renk çizilir.
 */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, mono?: string) {
  const s = height / MARK_VIEWBOX.height;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineWidth = MARK_STROKE;
  for (const st of MARK_STROKES) {
    if (mono) ctx.strokeStyle = mono;
    else {
      const g = ctx.createLinearGradient(st.from[0], st.from[1], st.to[0], st.to[1]);
      g.addColorStop(0, st.colors[0]);
      g.addColorStop(1, st.colors[1]);
      ctx.strokeStyle = g;
    }
    ctx.beginPath();
    ctx.moveTo(st.from[0], st.from[1]);
    ctx.lineTo(st.to[0], st.to[1]);
    ctx.stroke();
  }
  ctx.restore();
}
