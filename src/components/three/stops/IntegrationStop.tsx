"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { MACHINE } from "../parts/VendingMachine";
import { SpiralMachine, terminalOf } from "../parts/SpiralMachine";
import {
  COFFEE_TERMINAL,
  COMBO_SPEC,
  CoffeeMachine,
  DOUBLE_SPEC,
  SNACK_SPEC,
  TABLETOP_SPEC,
  TABLETOP_STAND,
  TabletopMachine,
} from "../parts/BrandMachines";
import { FlowLine } from "../parts/FlowLine";
import { haloMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";

const I = stopIndex("integration");

/**
 * Farklı tip ve "markalarda" 5 otomat (parts/BrandMachines): x konumu, gövdesi ve terminalinin
 * otomat merkezine göre konumu (veri hattı oradan başlar).
 */
const ROW: { key: string; x: number; node: ReactNode; terminal: Vec3 }[] = [
  { key: "snack", x: -3.45, node: <SpiralMachine spec={SNACK_SPEC} />, terminal: terminalOf(SNACK_SPEC) },
  { key: "coffee", x: -2.05, node: <CoffeeMachine />, terminal: COFFEE_TERMINAL },
  { key: "double", x: -0.3, node: <SpiralMachine spec={DOUBLE_SPEC} />, terminal: terminalOf(DOUBLE_SPEC) },
  {
    key: "tabletop",
    x: 1.45,
    node: <TabletopMachine />,
    terminal: ((t) => [t[0], t[1] + TABLETOP_STAND, t[2]] as Vec3)(terminalOf(TABLETOP_SPEC)),
  },
  { key: "combo", x: 2.95, node: <SpiralMachine spec={COMBO_SPEC} />, terminal: terminalOf(COMBO_SPEC) },
];

/** Uyumlu otomatlar sırasının üstündeki toplanma noktası (ana veri hattı da buradan geçer) */
const HUB: Vec3 = [0, 2.6, -0.6];

/**
 * Durak 2 — Entegrasyon: ana otomat saydamlaşır (HeroStop içinde, röntgen), terminalden kolondaki
 * kontrol kartına MDB hattı ışır; arkada farklı tipte 5 otomat yerden sırayla yükselir ve her birinin
 * MOBVEND terminali veri hattıyla ortak noktaya bağlanır: "hangi marka olursa olsun entegre olur".
 */
export function IntegrationStop() {
  const group = useStopGroup(I, 1.4);
  const row = world.anchors.brandsRow;
  const machine = world.anchors.machine;
  const items = useRef<(Group | null)[]>([]);
  const halo = useMemo(() => haloMaterial(PALETTE.sky, 0.35), []);

  // Her otomatın terminalinden ortak noktaya giden hat (dünya koordinatında)
  const lines = useMemo(
    () =>
      ROW.map(({ x, terminal }) => {
        const start: Vec3 = [row[0] + x + terminal[0], row[1] + terminal[1], row[2] + terminal[2] + 0.02];
        const hub: Vec3 = [row[0] + HUB[0], row[1] + HUB[1], row[2] + HUB[2]];
        const mid: Vec3 = [(start[0] + hub[0]) / 2, hub[1] + 0.4, (start[2] + hub[2]) / 2 + 0.6];
        return [start, mid, hub] as Vec3[];
      }),
    [row],
  );

  // Ana otomatın içinde: terminal → kolondaki kontrol kartı (MDB)
  const mdb = useMemo<Vec3[]>(() => {
    const [tx, ty, tz] = MACHINE.terminal;
    const [bx, by, bz] = MACHINE.board;
    return [
      [machine[0] + tx, machine[1] + ty - 0.06, machine[2] + tz - 0.05],
      [machine[0] + tx - 0.04, machine[1] + (ty + by) / 2, machine[2] + (tz + bz) / 2],
      [machine[0] + bx, machine[1] + by, machine[2] + bz + 0.01],
    ];
  }, [machine]);

  useFrame(() => {
    // Otomatlar sırayla yerden yükselir
    const w = weightOf(I, 1.1);
    items.current.forEach((g, i) => {
      if (!g) return;
      const local = Math.min(1, Math.max(0, w * 1.6 - i * 0.12));
      const e = 1 - Math.pow(1 - local, 3);
      g.position.y = -2.3 * (1 - e);
      g.visible = local > 0.001;
    });
  });

  const intensity = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...row]}>
        {ROW.map((r, i) => (
          <group key={r.key} position={[r.x, 0, 0]}>
            <group ref={(el) => void (items.current[i] = el)}>{r.node}</group>
          </group>
        ))}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0.2]} material={halo}>
          <planeGeometry args={[9, 3.2]} />
        </mesh>
      </group>
      {lines.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.008} packets={3} packetSize={0.03} speed={0.22} tubeOpacity={0.4} getIntensity={intensity} />
      ))}
      <FlowLine points={mdb} radius={0.007} packets={4} packetSize={0.022} speed={0.35} color="#00E4FC" tubeOpacity={0.8} getIntensity={intensity} />
    </group>
  );
}
