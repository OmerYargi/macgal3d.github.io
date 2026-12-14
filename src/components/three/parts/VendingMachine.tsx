"use client";

import type { ThreeElements } from "@react-three/fiber";
import { HERO_SPEC, SpiralMachine, boardOf, terminalOf } from "./SpiralMachine";

/**
 * Ana otomatın ölçüleri (metre). Diğer bileşenler terminal ve kontrol kartı konumunu buradan okur:
 * ödeme durağında telefon terminale dokunur, entegrasyon durağında MDB hattı terminalden karta gider.
 */
export const MACHINE = {
  width: HERO_SPEC.width,
  height: HERO_SPEC.height,
  depth: HERO_SPEC.depth,
  /** Terminalin otomat merkezine göre konumu (ön yüz, sağ kolon) */
  terminal: terminalOf(HERO_SPEC),
  /** Kolonun içindeki kontrol kartı (VMC) */
  board: boardOf(HERO_SPEC),
};

/**
 * Giriş / ödeme / entegrasyon duraklarının otomatı: stok durağındaki modelin gerçek oranlı sürümü.
 * - `getActivity` 0–1: yüksekken (ödeme durağı) her 3,2 sn'de bir satış olur; terminal onay verir, ürün düşer
 * - `getXray` 0–1: gövde saydamlaşır, kenar çizgileri ve kontrol kartı görünür (entegrasyon durağı)
 */
export function VendingMachine({
  getXray,
  getActivity,
  reduced,
  ...props
}: { getXray?: () => number; getActivity?: () => number; reduced?: boolean } & ThreeElements["group"]) {
  return <SpiralMachine spec={HERO_SPEC} getXray={getXray} getActivity={getActivity} reduced={reduced} {...props} />;
}
