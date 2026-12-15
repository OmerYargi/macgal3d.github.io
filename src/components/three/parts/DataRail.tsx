"use client";

import { world, type Vec3 } from "@/content/site.config";
import { BUDGET, useQuality } from "../quality";
import { FlowLine } from "./FlowLine";

const A = world.anchors;
const add = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/**
 * Tüm durakları birbirine bağlayan ana veri hattı: "bir ödemenin yolculuğu".
 * Terminalden başlar, otomatın içinden geçer, uyumlu otomatlar sırasının arkasından göğe,
 * filoya yükselir; stok, raporlama ve platformdan geçip son durakta M logosunda biter.
 * Noktalar sahne merkezlerine (world.anchors) göre hesaplanır; nesnelerin içinden değil
 * hemen arkasından/üstünden geçecek şekilde kaydırılmıştır.
 */
export const RAIL_POINTS: readonly Vec3[] = [
  add(A.terminal, [0, 0, -0.04]),
  add(A.machine, [0.3, 0.9, -0.25]),
  add(A.machine, [0.1, 1.5, -2.2]),
  add(A.brandsRow, [0, 2.6, -0.6]),
  add(A.brandsRow, [1.0, 5.2, -4.5]),
  add(A.fleet, [0, 0, 0]),
  add(A.fleet, [3.6, -2.6, -5]),
  add(A.stock, [0, 5.1, -0.8]),
  // raporlama kamerasının (sağ ön) üstünden geçer; grafiğe yukarıdan iner
  add(A.stock, [-4.0, 6.6, -4.6]),
  add(A.chart, [0, 2.6, -1.0]),
  add(A.chart, [1.6, 2.6, -5.2]),
  add(A.core, [0, 0, 0]),
  add(A.core, [1.6, 3.6, -5.5]),
  add(A.turntable, [0, 2.4, -0.4]),
  add(A.turntable, [0, 0.4, 0]),
  add(A.turntable, [-2.6, 4.4, -5.5]),
  add(A.logo, [0, 0, -0.4]),
];

export function DataRail() {
  const { tier } = useQuality();
  return (
    <FlowLine
      points={RAIL_POINTS}
      radius={0.008}
      packets={BUDGET[tier].packets}
      packetSize={0.026}
      speed={0.012}
      tubeOpacity={0.38}
    />
  );
}
