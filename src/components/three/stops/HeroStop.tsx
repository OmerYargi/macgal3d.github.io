"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { world } from "@/content/site.config";
import { VendingMachine } from "../parts/VendingMachine";
import { GltfModel } from "../parts/GltfModel";
import { haloMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I_HERO = stopIndex("hero");
const I_PAY = stopIndex("payment");
const I_INT = stopIndex("integration");

/**
 * Durak 0 — Hero: karanlık vitrinde tek otomat. Aynı otomat ödeme (1) ve entegrasyon (2)
 * duraklarında da sahnededir; entegrasyonda gövdesi saydamlaşır (röntgen).
 */
export function HeroStop() {
  const group = useStopGroup(I_HERO, I_INT + 1.4 - I_HERO);
  const { reduced } = useQuality();
  const halo = useMemo(() => haloMaterial(PALETTE.sky, 0.55), []);
  const ring = useMemo(() => haloMaterial(PALETTE.cyan, 0.25), []);
  const ringRef = useRef<Mesh>(null);

  useFrame((s) => {
    if (ringRef.current && !reduced) {
      const k = 1 + 0.06 * Math.sin(s.clock.elapsedTime * 1.4);
      ringRef.current.scale.setScalar(k);
    }
  });

  const modelUrl = world.models.machine;
  return (
    <group ref={group} position={[...world.anchors.machine]}>
      {modelUrl ? (
        <GltfModel url={modelUrl} />
      ) : (
        // Satış (terminal onayı + ürünün düşmesi) yalnızca ödeme durağına yaklaşınca başlar;
        // döngü ödeme durağındaki telefon animasyonuyla (3,2 sn) eş zamanlıdır.
        <VendingMachine getXray={() => weightOf(I_INT, 0.9)} getActivity={() => weightOf(I_PAY)} reduced={reduced} />
      )}
      {/* zemin parıltısı */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0.1]} material={halo}>
        <planeGeometry args={[4.2, 4.2]} />
      </mesh>
      <mesh ref={ringRef} rotation-x={-Math.PI / 2} position={[0, 0.006, 0.1]} material={ring}>
        <ringGeometry args={[1.35, 1.38, 96]} />
      </mesh>
    </group>
  );
}
