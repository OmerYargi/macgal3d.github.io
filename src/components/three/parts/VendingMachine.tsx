"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { world } from "@/content/site.config";
import { asset } from "@/lib/base-path";
import { ModelBoundary, ModelMachine } from "./ModelMachine";
import { HERO_SPEC, SpiralMachine, boardOf, terminalOf } from "./SpiralMachine";

const MODEL = world.models.machine;
const M = world.models.machineSpec;

// Model, sahne kurulmadan indirilmeye başlar (bu dosya yalnızca tarayıcıda, 3D parçasıyla birlikte yüklenir)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/**
 * Ana otomatın ölçüleri (metre). Diğer bileşenler terminal ve kontrol kartı konumunu buradan okur:
 * ödeme durağında kredi kartı terminale okutulur, entegrasyon durağında MDB hattı terminalden karta gider.
 */
export const MACHINE: {
  /** Terminalin takıldığı nokta, otomatın merkezine göre (ön yüz, sağ kolon) */
  terminal: readonly [number, number, number];
  /** Kolonun içindeki kontrol kartı (VMC) */
  board: readonly [number, number, number];
} = MODEL ? { terminal: M.terminal, board: M.board } : { terminal: terminalOf(HERO_SPEC), board: boardOf(HERO_SPEC) };

/**
 * Giriş / ödeme / entegrasyon duraklarının otomatı (üç durakta aynı nesnedir).
 * `world.models.machine` doluysa gerçek otomatın modeli (ModelMachine), boşsa kodla çizilen otomat gösterilir;
 * model indirilemezse de kodla çizilen otomata düşülür.
 * - `getActivity` 0–1: yüksekken (ödeme durağı) her döngüde bir satış olur (payment-cycle.ts); terminal onay verir
 *   (kodla çizilen otomatta ürün de düşer)
 * - `getXray` 0–1: gövde saydamlaşır, kenar çizgileri ve kontrol kartı görünür (entegrasyon durağı)
 */
export function VendingMachine(
  props: { getXray?: () => number; getActivity?: () => number; reduced?: boolean } & ThreeElements["group"],
) {
  const procedural = <SpiralMachine spec={HERO_SPEC} {...props} />;
  if (!MODEL) return procedural;
  return (
    <ModelBoundary fallback={procedural}>
      <ModelMachine url={MODEL} {...props} />
    </ModelBoundary>
  );
}
