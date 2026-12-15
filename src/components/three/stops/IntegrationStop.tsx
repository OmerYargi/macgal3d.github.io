"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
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
import { ContactShadow } from "../parts/ContactShadow";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";

const I = stopIndex("integration");

/**
 * Farklı tipte 5 otomat (parts/BrandMachines): x konumu, gövdesi, terminalinin otomat merkezine
 * göre konumu (veri hattı oradan başlar) ve zemindeki gölgesinin boyu.
 */
const ROW: { key: string; x: number; node: ReactNode; terminal: Vec3; shadow: readonly [number, number] }[] = [
  { key: "snack", x: -3.45, node: <SpiralMachine spec={SNACK_SPEC} />, terminal: terminalOf(SNACK_SPEC), shadow: [2.2, 2.0] },
  { key: "coffee", x: -2.05, node: <CoffeeMachine />, terminal: COFFEE_TERMINAL, shadow: [1.8, 1.8] },
  { key: "double", x: -0.3, node: <SpiralMachine spec={DOUBLE_SPEC} />, terminal: terminalOf(DOUBLE_SPEC), shadow: [3.2, 2.1] },
  {
    key: "tabletop",
    x: 1.45,
    node: <TabletopMachine />,
    terminal: ((t) => [t[0], t[1] + TABLETOP_STAND, t[2]] as Vec3)(terminalOf(TABLETOP_SPEC)),
    shadow: [1.5, 1.4],
  },
  { key: "combo", x: 2.95, node: <SpiralMachine spec={COMBO_SPEC} />, terminal: terminalOf(COMBO_SPEC), shadow: [2.4, 2.1] },
];

/** Uyumlu otomatlar sırasının üstündeki toplanma noktası (ana veri hattı da buradan geçer) */
const HUB: Vec3 = [0, 2.6, -0.6];

/**
 * Durak 2 — Entegrasyon: ana otomat saydamlaşır (HeroStop içinde, röntgen), terminalden kolondaki
 * kontrol kartına MDB hattı çizilir; arkada farklı tipte 5 "kil maket" otomat zeminden sırayla
 * yükselir (dikeyde büyür) ve her birinin MOBVEND terminali veri hattıyla ortak noktaya bağlanır:
 * "hangi marka olursa olsun entegre olur".
 */
export function IntegrationStop() {
  const group = useStopGroup(I, 1.4);
  const row = world.anchors.brandsRow;
  const machine = world.anchors.machine;
  const items = useRef<(Group | null)[]>([]);
  const shadows = useRef<(Mesh | null)[]>([]);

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
    // Otomatlar sırayla zeminden yükselir: dikeyde 0 → tam boy; gölgeleri de birlikte büyür
    const w = weightOf(I, 1.1);
    items.current.forEach((g, i) => {
      if (!g) return;
      const local = Math.min(1, Math.max(0, w * 1.6 - i * 0.12));
      const e = 1 - Math.pow(1 - local, 3);
      g.scale.y = Math.max(0.001, e);
      g.visible = local > 0.001;
      const sh = shadows.current[i];
      if (sh) {
        sh.scale.setScalar(Math.max(0.001, e));
        sh.visible = g.visible;
      }
    });
  });

  const intensity = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...row]}>
        {ROW.map((r, i) => (
          <group key={r.key} position={[r.x, 0, 0]}>
            <group ref={(el) => void (items.current[i] = el)}>{r.node}</group>
            <ContactShadow ref={(el) => void (shadows.current[i] = el)} size={r.shadow} opacity={0.3} />
          </group>
        ))}
      </group>
      {lines.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.008} packets={3} packetSize={0.03} speed={0.22} tubeOpacity={0.55} getIntensity={intensity} />
      ))}
      <FlowLine points={mdb} radius={0.007} packets={4} packetSize={0.022} speed={0.35} tubeOpacity={0.9} getIntensity={intensity} />
    </group>
  );
}
