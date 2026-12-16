"use client";

import { useMemo } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { MARK_VIEWBOX } from "@/lib/brand-mark";
import { HEX, PALETTE } from "../palette";
import { drawMark, flatMaterial } from "./shared";

/**
 * Terminal ekranı: vurgu mavisi zemin, beyaz M işareti ve temassız ödeme dalgaları (metin yok).
 * Sahnedeki tek doygun renkli yüzeydir: göz her durakta önce terminali bulur.
 */
let screenTex: CanvasTexture | null = null;
function getScreenTexture() {
  // Sahnede 7 terminal var: ekran bir kez çizilir, hepsi aynı dokuyu kullanır
  screenTex ??= makeScreenTexture();
  return screenTex;
}

function makeScreenTexture() {
  const w = 256;
  const h = 336;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, HEX.primary);
  bg.addColorStop(1, HEX.primaryDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // M işareti (üstte, küçük, tek renk)
  const s = 0.62;
  drawMark(ctx, w / 2 - (MARK_VIEWBOX.width * s) / 2, 34, MARK_VIEWBOX.height * s, HEX.surface);

  // Temassız ödeme dalgaları
  ctx.strokeStyle = HEX.surface;
  ctx.lineCap = "round";
  const cx = w / 2 - 34;
  const cy = 206;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 1 - i * 0.2;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, 22 + i * 22, -Math.PI / 3.2, Math.PI / 3.2);
    ctx.stroke();
  }
  // alt bilgi çubukları (soyut arayüz)
  ctx.fillStyle = HEX.surface;
  ctx.globalAlpha = 0.28;
  ctx.fillRect(40, 292, w - 80, 8);
  ctx.globalAlpha = 1;
  ctx.fillRect(40, 292, (w - 80) * 0.6, 8);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * MOBVEND ödeme terminali (prosedürel). Ölçüler metre: 0.20 x 0.28 x 0.045.
 * `getFlash` 0–1 döndürürse ekran o oranda "ödeme onaylandı" yeşiline geçer.
 */
export function PaymentTerminal({ getFlash, ...props }: { getFlash?: () => number } & ThreeElements["group"]) {
  const shell = useMemo(() => new MeshStandardMaterial({ color: PALETTE.ink, metalness: 0.25, roughness: 0.38, envMapIntensity: 1 }), []);
  const texture = useMemo(() => getScreenTexture(), []);
  const screen = useMemo(() => new MeshBasicMaterial({ map: texture, toneMapped: false }), [texture]);
  // Onay katmanı: ekranın hemen önünde, yalnızca satış anında görünür
  const ok = useMemo(() => flatMaterial(PALETTE.success, 0), []);
  const led = useMemo(() => flatMaterial(PALETTE.primaryOnDark), []);

  useFrame(() => {
    const f = getFlash ? getFlash() : 0;
    ok.opacity = f * 0.9;
    led.color.copy(PALETTE.primaryOnDark).lerp(PALETTE.success, f);
  });

  return (
    <group {...props}>
      <RoundedBox args={[0.2, 0.28, 0.045]} radius={0.014} smoothness={3} material={shell} />
      <mesh position={[0, -0.005, 0.0232]} material={screen}>
        <planeGeometry args={[0.165, 0.216]} />
      </mesh>
      {getFlash && (
        <mesh position={[0, -0.005, 0.0236]} material={ok}>
          <planeGeometry args={[0.165, 0.216]} />
        </mesh>
      )}
      {/* üst durum ışığı */}
      <mesh position={[0, 0.124, 0.0232]} material={led}>
        <planeGeometry args={[0.05, 0.004]} />
      </mesh>
    </group>
  );
}
