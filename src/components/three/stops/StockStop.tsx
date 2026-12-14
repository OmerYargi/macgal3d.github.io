"use client";

import { useMemo } from "react";
import { world } from "@/content/site.config";
import { SpiralMachine } from "../parts/SpiralMachine";
import { haloMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("stock");
/**
 * Otomat kameraya tam karşıdan değil, 3/4 açıyla bakar: spirallerin derinliği ve ürün sıraları
 * ancak böyle okunur. Değer radyan; büyüdükçe makinenin sol yanı daha çok görünür.
 */
const YAW_OFFSET = 0.42;

/**
 * Durak 4 — Stok: spiralli bir otomatın kesit görünümü (parts/SpiralMachine).
 * Satış oldukça şeritler azalır; kritik şerit pembe yanıp söner ve yeniden dolar,
 * kolondaki ekran tüm şeritlerin doluluğunu anlık gösterir: "boşalan ürünü zamanında yenileyin".
 */
export function StockStop() {
  const group = useStopGroup(I, 1.4);
  const { reduced } = useQuality();
  const [ax, ay, az] = world.anchors.stock;
  const cam = world.cameras.stock.position;
  const yaw = Math.atan2(cam[0] - ax, cam[2] - az) + YAW_OFFSET;
  const floor = useMemo(() => haloMaterial(PALETTE.blue, 0.55), []);

  return (
    <group ref={group} position={[ax, ay, az]} rotation-y={yaw}>
      <SpiralMachine reduced={reduced} getWeight={() => weightOf(I, 1.2)} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0.6]} material={floor}>
        <planeGeometry args={[6, 4]} />
      </mesh>
    </group>
  );
}
