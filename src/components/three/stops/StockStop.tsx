"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { world } from "@/content/site.config";
import { ModelBoundary } from "../parts/ModelMachine";
import { StockMachine } from "../parts/StockMachine";
import { SpiralMachine } from "../parts/SpiralMachine";
import { ContactShadow } from "../parts/ContactShadow";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("stock");
/**
 * Otomat kameraya tam karşıdan değil, 3/4 açıyla bakar: spirallerin derinliği ve ürün sıraları
 * ancak böyle okunur. Değer radyan; büyüdükçe makinenin sol yanı daha çok görünür.
 */
const YAW_OFFSET = 0.24;
/** Gerçek otomat 1,83 m'dir; rafların içi okunsun diye sahnede bu kat büyütülür (≈ 3,4 m) */
const SCALE = 1.85;

const { machine: MACHINE, products: PRODUCTS } = world.models;

/**
 * Durak 5 — Stok: rafları dolu gerçek otomat (parts/StockMachine, K29).
 * Satış oldukça şeritler azalır; boşalan şerit kırmızı yanıp söner ve yeniden dolar: "boşalan ürünü zamanında yenileyin".
 * Model dosyaları yoksa ya da yüklenemezse kodla çizilen otomata (parts/SpiralMachine) düşülür.
 */
export function StockStop() {
  const group = useStopGroup(I, 1.4);
  const stage = useRef<Group>(null);
  const { reduced, tier } = useQuality();
  // Komşu duraklardan bakınca kadraja sızmasın: kamera yola çıkınca yerine gelir
  useFrame(() => {
    const k = Math.min(1, weightOf(I, 1) * 4);
    if (!stage.current) return;
    stage.current.visible = k > 0.001;
    stage.current.scale.setScalar(Math.max(0.001, k));
  });
  const [ax, ay, az] = world.anchors.stock;
  const cam = world.cameras.stock.position;
  const yaw = Math.atan2(cam[0] - ax, cam[2] - az) + YAW_OFFSET;

  const procedural = (
    <>
      <SpiralMachine reduced={reduced} getWeight={() => weightOf(I, 1.2)} />
      <ContactShadow size={[6.6, 3.6]} opacity={0.36} position={[0, 0.004, 0.06]} />
    </>
  );

  return (
    <group ref={group} position={[ax, ay, az]} rotation-y={yaw}>
      <group ref={stage}>
        {MACHINE && PRODUCTS ? (
          <ModelBoundary fallback={procedural}>
            <group scale={SCALE}>
              <StockMachine url={MACHINE} reduced={reduced} lite={tier === "low"} getWeight={() => weightOf(I, 1.2)} />
              <ContactShadow size={[2.8, 2.3]} opacity={0.36} position={[0, 0.003, 0.04]} />
            </group>
          </ModelBoundary>
        ) : (
          procedural
        )}
      </group>
    </group>
  );
}
