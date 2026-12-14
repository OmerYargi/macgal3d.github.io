"use client";

import { CanvasTexture, Color, MeshBasicMaterial, AdditiveBlending, type ColorRepresentation } from "three";
import { MARK_STROKE, MARK_STROKES, MARK_VIEWBOX } from "@/lib/brand-mark";

/** Tek seferlik üretilen radyal ışık lekesi dokusu (zemin parıltıları, haleler). 64x64, ~0 KB. */
let glowTex: CanvasTexture | null = null;
export function getGlowTexture() {
  if (glowTex) return glowTex;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  glowTex = new CanvasTexture(canvas);
  return glowTex;
}

/**
 * Işıyan (bloom'a giren) malzeme. `boost` > 1 değerleri renk sınırını aşar ve
 * yalnızca bu yüzeyler parlar (Bloom eşiği 0.9).
 */
export function glowMaterial(color: ColorRepresentation, boost = 2, opacity = 1) {
  const c = new Color(color).multiplyScalar(boost);
  return new MeshBasicMaterial({
    color: c,
    toneMapped: false,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
}

/** Saydam, toplamsal (additive) hale malzemesi */
export function haloMaterial(color: ColorRepresentation, opacity = 0.6) {
  return new MeshBasicMaterial({
    color,
    map: getGlowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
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
