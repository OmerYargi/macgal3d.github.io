"use client";

import { useMemo } from "react";
import { world } from "@/content/site.config";
import { VendingMachine } from "../parts/VendingMachine";
import { GltfModel } from "../parts/GltfModel";
import { ContactShadow } from "../parts/ContactShadow";
import { flatMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I_HERO = stopIndex("hero");
const I_PAY = stopIndex("payment");
const I_INT = stopIndex("integration");

/**
 * Durak 0 — Giriş: karanlık sahnede tek otomat; vitrini ve terminali ışır. Aynı otomat ödeme (1) ve entegrasyon (2)
 * duraklarında da sahnededir; entegrasyonda gövdesi saydamlaşır (röntgen).
 */
export function HeroStop() {
  const group = useStopGroup(I_HERO, I_INT + 1.4 - I_HERO);
  const { reduced } = useQuality();
  const ring = useMemo(() => flatMaterial(PALETTE.line, 0.22), []);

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
      <ContactShadow size={[3.2, 2.4]} opacity={0.36} position={[0, 0.004, 0.04]} />
      {/* zemindeki ince ölçü halkası */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0.05]} material={ring}>
        <ringGeometry args={[1.42, 1.428, 128]} />
      </mesh>
    </group>
  );
}
