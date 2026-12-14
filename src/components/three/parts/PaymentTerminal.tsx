"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, Color, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { MARK_VIEWBOX } from "@/lib/brand-mark";
import { PALETTE } from "../palette";
import { drawMark, glowMaterial } from "./shared";

/** Terminal ekranı: gece laciverti zemin, M işareti ve temassız ödeme dalgaları (metin yok). */
function makeScreenTexture() {
  const w = 256;
  const h = 336;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b1a3d");
  bg.addColorStop(1, "#050b1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // M işareti (üstte, küçük)
  const s = 0.62;
  drawMark(ctx, w / 2 - (MARK_VIEWBOX.width * s) / 2, 34, MARK_VIEWBOX.height * s);

  // Temassız ödeme dalgaları
  ctx.strokeStyle = "#00E4FC";
  ctx.lineCap = "round";
  const cx = w / 2 - 34;
  const cy = 206;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 1 - i * 0.18;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, 22 + i * 22, -Math.PI / 3.2, Math.PI / 3.2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // alt bilgi çubukları (soyut arayüz)
  ctx.fillStyle = "rgba(169,184,214,0.25)";
  ctx.fillRect(40, 292, w - 80, 8);
  ctx.fillStyle = "rgba(0,179,255,0.8)";
  ctx.fillRect(40, 292, (w - 80) * 0.6, 8);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * MOBVEND ödeme terminali (prosedürel). Ölçüler metre: 0.20 x 0.28 x 0.045.
 * `getFlash` 0–1 döndürürse ekran o oranda "ödeme onaylandı" yeşiline yanar.
 */
export function PaymentTerminal({ getFlash, ...props }: { getFlash?: () => number } & ThreeElements["group"]) {
  const shell = useMemo(
    () => new MeshStandardMaterial({ color: "#10182b", metalness: 0.45, roughness: 0.42, envMapIntensity: 1.2 }),
    [],
  );
  const texture = useMemo(() => makeScreenTexture(), []);
  const screen = useMemo(() => new MeshBasicMaterial({ map: texture, toneMapped: false }), [texture]);
  const led = useMemo(() => glowMaterial(PALETTE.cyan, 2.6), []);
  const white = useMemo(() => new Color(1.25, 1.25, 1.25), []);
  const ok = useMemo(() => new Color(PALETTE.success).multiplyScalar(1.6), []);
  const ledColor = useRef(new Color());

  useFrame(() => {
    const f = getFlash ? getFlash() : 0;
    screen.color.copy(white).lerp(ok, f * 0.55);
    ledColor.current.copy(PALETTE.cyan).lerp(PALETTE.success, f).multiplyScalar(2.6);
    led.color.copy(ledColor.current);
  });

  return (
    <group {...props}>
      <RoundedBox args={[0.2, 0.28, 0.045]} radius={0.014} smoothness={3} material={shell} />
      <mesh position={[0, -0.005, 0.0232]} material={screen}>
        <planeGeometry args={[0.165, 0.216]} />
      </mesh>
      {/* üst durum ışığı */}
      <mesh position={[0, 0.124, 0.0232]} material={led}>
        <planeGeometry args={[0.05, 0.004]} />
      </mesh>
    </group>
  );
}
