"use client";

import { useMemo } from "react";
import { world, type Vec3 } from "@/content/site.config";
import { BUDGET, useQuality } from "../quality";
import { FlowLine } from "./FlowLine";
import { markMotor } from "./stage-layout";

const A = world.anchors;
const add = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** Raporlama grafiğinin kendi eksenindeki bir nokta (x = saat ekseni, z = derinlik) → dünya koordinatı */
const onChart = (p: Vec3): Vec3 => {
  const c = Math.cos(world.facing.chart);
  const s = Math.sin(world.facing.chart);
  return [A.chart[0] + p[0] * c + p[2] * s, A.chart[1] + p[1], A.chart[2] - p[0] * s + p[2] * c];
};

/**
 * "İplik": tüm durakları birbirine bağlayan ana veri hattı — "bir ödemenin yolculuğu".
 * Yolculuğun baştan sona tek sabit öğesidir; kamera her durakta onu yeniden bulur (bkz. K22).
 * Terminalden başlar, otomatın içinden geçer, uyumlu otomatlar sırasının arkasından göğe,
 * filoya yükselir; stok, raporlama ve platformdan geçip son durakta M yayını döndüren motorda biter (motorun yeri dikey ekranda farklıdır).
 * Noktalar sahne merkezlerine (world.anchors) göre hesaplanır; nesnelerin içinden değil
 * hemen arkasından/üstünden geçecek şekilde kaydırılmıştır.
 */
export const railPoints = (portrait: boolean): readonly Vec3[] => [
  add(A.terminal, [0, 0, -0.04]),
  add(A.machine, [0.3, 0.9, -0.25]),
  add(A.machine, [0.1, 1.5, -2.2]),
  add(A.brandsRow, [0, 2.6, -0.6]),
  add(A.brandsRow, [1.0, 5.2, -4.5]),
  add(A.fleet, [0, 0, 0]),
  add(A.fleet, [3.6, -2.6, -5]),
  add(A.stock, [0, 5.1, -0.8]),
  // raporlama kamerasının (sağ ön) üstünden geçer; grafiğin sol arka köşesine iner ve kaidenin ARKASINA dalar:
  // arka yüz boyunca (zaman ekseni yönünde) görünmeden ilerler — cama yalnızca ışığı vurur (ReportsStop) —
  // sonra sağ arka köşeden çıkıp platforma yükselir
  add(A.stock, [-4.0, 6.6, -4.6]),
  onChart([-5.6, 4.6, -2.2]),
  onChart([-3.5, 1.2, -1.55]),
  onChart([-2.8, -0.12, -1.4]),
  onChart([0, -0.13, -1.4]),
  onChart([2.8, -0.12, -1.4]),
  onChart([3.45, 1.05, -1.75]),
  add(A.core, [0, 0, 0]),
  add(A.core, [1.6, 3.6, -5.5]),
  add(A.turntable, [0, 2.4, -0.4]),
  add(A.turntable, [0, 0.4, 0]),
  add(A.turntable, [-2.6, 4.4, -5.5]),
  // M'nin üstünden ve arkasından sola aşar, motora yukarıdan iner: hat M'nin önünden geçmez
  add(A.logo, [1.2, 3.0, -3.6]),
  add(markMotor(portrait), [0, 1.9, -1.5]),
  markMotor(portrait),
];

export function DataRail() {
  const { tier, portrait } = useQuality();
  const points = useMemo(() => railPoints(portrait), [portrait]);
  return (
    <FlowLine
      points={points}
      radius={0.011}
      packets={BUDGET[tier].packets}
      packetSize={0.03}
      speed={0.012}
      tubeOpacity={0.92}
      boost={world.effects.threadBoost}
      halo
    />
  );
}
