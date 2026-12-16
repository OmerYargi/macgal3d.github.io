"use client";

import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, LatheGeometry, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, Vector2 } from "three";
import { HEX, PALETTE } from "../palette";
import { HERO_SPEC, SpiralMachine, terminalOf, type MachineSpec } from "./SpiralMachine";
import { PaymentTerminal } from "./PaymentTerminal";
import { flatMaterial } from "./shared";

/*
 * Entegrasyon durağındaki "farklı marka" otomatları. Hiçbiri gerçek bir markanın ürününü taklit etmez:
 * oranı ve raf düzeni farklı genel otomat tipleridir; panolarda logo/yazı yoktur (MOBVEND logosu da
 * yoktur — bunlar MOBVEND'in değil, üçüncü taraf üreticilerin otomatlarını temsil eder).
 *
 * Hepsi "kil maket" gibi tek ton koyu renktedir; üzerlerindeki tek ışıklı parça MOBVEND ödeme
 * terminalidir: "hangi marka olursa olsun, değişmeyen şey terminal".
 */

/** Kil maket görünümü: gövde, vitrin ve ürünler aynı koyu ton ailesinden; vitrinleri ışımaz */
const CLAY_LOOK = {
  body: HEX.clay,
  inset: HEX.clayShade,
  trim: HEX.clayShade,
  recess: HEX.steel,
  accent: HEX.steel,
  interior: [HEX.steel, HEX.clayShade],
  products: HEX.productsClay,
  led: HEX.steel,
  header: { color: HEX.clayShade, mark: false },
} as const;

const lite = (s: Partial<MachineSpec>): MachineSpec => ({
  ...HERO_SPEC,
  ...CLAY_LOOK,
  alerts: false,
  vend: false,
  lite: true,
  timing: undefined,
  ...s,
});

/** Dar atıştırmalık otomatı */
export const SNACK_SPEC = lite({
  width: 0.95,
  height: 1.95,
  depth: 0.8,
  col: 0.28,
  top: 0.22,
  base: 0.42,
  rows: ["box", "bag", "bag", "chips", "chips"],
  lanes: 4,
  productScale: 0.55,
  coilFront: 0.1,
  column: { terminal: [1.22, 0.85], slot: 0.9, coin: 0.78 },
});

/** Geniş çift gövdeli otomat — sıradaki tek koyu ton (ritim için bir kademe koyu kil) */
export const DOUBLE_SPEC = lite({
  width: 1.6,
  height: 1.95,
  depth: 0.85,
  col: 0.3,
  top: 0.24,
  base: 0.42,
  rows: ["bottle", "can", "box", "bag", "chips"],
  lanes: 7,
  productScale: 0.55,
  coilFront: 0.1,
  body: HEX.clayShade,
  inset: HEX.steel,
  trim: HEX.steel,
  header: { color: HEX.steel, mark: false },
  column: { screen: [1.56, 0.2, 0.13], terminal: [1.24, 0.9], keypad: [0.98, 0.5], slot: 0.82, coin: 0.7 },
});

/** Kombi otomat (içecek + atıştırmalık) */
export const COMBO_SPEC = lite({
  width: 1.1,
  height: 2.05,
  depth: 0.85,
  col: 0.3,
  top: 0.24,
  base: 0.42,
  rows: ["bottle", "bottle", "can", "bag", "chips"],
  lanes: 5,
  productScale: 0.52,
  coilFront: 0.1,
  column: { screen: [1.66, 0.2, 0.13], terminal: [1.3, 0.9], slot: 0.9, coin: 0.78 },
});

/** Masaüstü otomat (tezgâh üstü), bir dolabın üzerinde */
export const TABLETOP_SPEC = lite({
  width: 0.6,
  height: 0.8,
  depth: 0.5,
  side: 0.03,
  col: 0.17,
  top: 0.1,
  base: 0.12,
  back: 0.03,
  rows: ["can", "box", "bag"],
  lanes: 3,
  slots: 4,
  productScale: 0.42,
  coilFront: 0.07,
  column: { terminal: [0.46, 0.62], slot: 0.28, coin: 0.2 },
});
export const TABLETOP_STAND = 0.62;

/* -------------------------------------------------------------------------- */
/*  Kahve otomatı (spiral yok): büyük ön görsel, dokunmatik ekran, bardak bölmesi        */
/* -------------------------------------------------------------------------- */

export const COFFEE = { width: 0.72, height: 1.9, depth: 0.66 };
/** Terminalin kahve otomatı merkezine göre konumu */
export const COFFEE_TERMINAL: [number, number, number] = [0.2, 1.08, COFFEE.depth / 2 + 0.03];

/** Ön panel görseli: kil tonunda bardak silüeti ve buhar kıvrımları (metin yok) */
function makeCoffeeArt() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 360;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = HEX.clayShade;
  ctx.fillRect(0, 0, c.width, c.height);
  // bardak
  ctx.fillStyle = HEX.steel;
  ctx.beginPath();
  ctx.moveTo(78, 200);
  ctx.lineTo(178, 200);
  ctx.lineTo(166, 300);
  ctx.lineTo(90, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HEX.steel;
  ctx.fillRect(78, 196, 100, 10);
  ctx.strokeStyle = HEX.steel;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(182, 238, 20, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // buhar
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const x of [104, 128, 152]) {
    ctx.beginPath();
    ctx.moveTo(x, 180);
    ctx.bezierCurveTo(x - 18, 150, x + 18, 120, x, 86);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function CoffeeMachine(props: ThreeElements["group"]) {
  const { width: W, height: H, depth: D } = COFFEE;
  const m = useMemo(
    () => ({
      body: new MeshStandardMaterial({ color: PALETTE.clay, metalness: 0.15, roughness: 0.55, envMapIntensity: 0.9 }),
      trim: new MeshStandardMaterial({ color: PALETTE.steel, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.2 }),
      art: new MeshBasicMaterial({ map: makeCoffeeArt(), toneMapped: false }),
      screen: flatMaterial(PALETTE.steel),
      screenGlow: flatMaterial(PALETTE.line, 0.9),
      bay: new MeshStandardMaterial({ color: PALETTE.steel, roughness: 0.9 }),
      warm: flatMaterial(PALETTE.line),
      cup: new MeshStandardMaterial({ color: PALETTE.chrome, roughness: 0.5 }),
      grill: new MeshStandardMaterial({ color: PALETTE.clayShade, metalness: 0.3, roughness: 0.45 }),
    }),
    [],
  );
  const cup = useMemo(
    () =>
      new LatheGeometry(
        [
          [0, 0],
          [0.028, 0],
          [0.036, 0.09],
          [0.033, 0.09],
          [0.026, 0.004],
          [0, 0.004],
        ].map(([x, y]) => new Vector2(x, y)),
        20,
      ),
    [],
  );
  return (
    <group {...props}>
      <RoundedBox args={[W, H, D]} radius={0.04} smoothness={3} position={[0, H / 2, 0]} material={m.body} />
      {/* krom çerçeve şeritleri */}
      {[-W / 2 + 0.012, W / 2 - 0.012].map((x) => (
        <mesh key={x} position={[x, H / 2, D / 2 + 0.002]} material={m.trim}>
          <boxGeometry args={[0.012, H - 0.1, 0.01]} />
        </mesh>
      ))}
      {/* ön görsel */}
      <mesh position={[-0.08, 1.33, D / 2 + 0.003]} material={m.art}>
        <planeGeometry args={[0.46, 0.65]} />
      </mesh>
      {/* dokunmatik ekran + terminal (sağ sütun) */}
      <RoundedBox args={[0.17, 0.24, 0.02]} radius={0.01} smoothness={2} position={[0.235, 1.48, D / 2 + 0.008]} material={m.grill} />
      <mesh position={[0.235, 1.48, D / 2 + 0.0185]} material={m.screen}>
        <planeGeometry args={[0.15, 0.21]} />
      </mesh>
      {[0.05, 0, -0.05].map((y) => (
        <mesh key={y} position={[0.235, 1.48 + y, D / 2 + 0.019]} material={m.screenGlow}>
          <planeGeometry args={[0.11, 0.022]} />
        </mesh>
      ))}
      <PaymentTerminal position={COFFEE_TERMINAL} scale={0.75} />
      {/* bardak bölmesi */}
      <mesh position={[0, 0.66, D / 2 + 0.002]} material={m.bay}>
        <planeGeometry args={[0.3, 0.34]} />
      </mesh>
      <mesh position={[0, 0.82, D / 2 - 0.03]} material={m.warm}>
        <boxGeometry args={[0.26, 0.01, 0.01]} />
      </mesh>
      <mesh position={[0, 0.78, D / 2 - 0.05]} material={m.trim}>
        <cylinderGeometry args={[0.012, 0.016, 0.05, 12]} />
      </mesh>
      <mesh geometry={cup} position={[0, 0.515, D / 2 - 0.06]} material={m.cup} />
      <mesh position={[0, 0.5, D / 2 - 0.04]} material={m.grill}>
        <boxGeometry args={[0.28, 0.012, 0.12]} />
      </mesh>
      {/* alt havalandırma ızgarası */}
      {[0.2, 0.17, 0.14].map((y) => (
        <mesh key={y} position={[0, y, D / 2 + 0.002]} material={m.grill}>
          <boxGeometry args={[0.4, 0.012, 0.004]} />
        </mesh>
      ))}
    </group>
  );
}

/** Masaüstü otomat + altındaki dolap */
export function TabletopMachine(props: ThreeElements["group"]) {
  const body = useMemo(() => new MeshStandardMaterial({ color: PALETTE.clayShade, metalness: 0.15, roughness: 0.55, envMapIntensity: 0.9 }), []);
  const S = TABLETOP_SPEC;
  return (
    <group {...props}>
      <RoundedBox args={[S.width - 0.04, TABLETOP_STAND, S.depth - 0.04]} radius={0.025} smoothness={3} position={[0, TABLETOP_STAND / 2, 0]} material={body} />
      <SpiralMachine spec={S} position={[0, TABLETOP_STAND, 0]} />
    </group>
  );
}

/** Kahve/masaüstü dışındaki tipler için terminal konumu */
export const terminalOfSpec = terminalOf;
