"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { MeshStandardMaterial, type Group } from "three";
import { world } from "@/content/site.config";
import { ModelBoundary } from "../parts/ModelMachine";
import { ModelWallet } from "../parts/ModelWallet";
import { ContactShadow } from "../parts/ContactShadow";
import { PaymentTerminal } from "../parts/PaymentTerminal";
import { flatMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("wallet");
/** Sahne kameraya tam karşıdan değil, 3/4 açıyla durur (radyan) */
const YAW_OFFSET = 0.24;
const SCALE = 1.22;

/**
 * Durak 2 — Personel Kart (K32): dev kartların üstünde üç mekân (spor salonu, fabrika, şirket). Öndeki mekânda
 * kart tanımlanır, bakiyesi dolar, terminale okutulur, tutar düşer. Model: parts/ModelWallet.
 * `world.models.wallet` boşsa ya da dosya yüklenemezse sade kart + terminal gösterilir.
 */
export function WalletStop() {
  const group = useStopGroup(I, 1.3);
  const stage = useRef<Group>(null);
  const { reduced, portrait } = useQuality();
  // Komşu duraklardan bakınca kadraja sızmasın: kamera yola çıkınca yerine gelir
  useFrame(() => {
    const k = Math.min(1, weightOf(I, 1) * 4);
    if (!stage.current) return;
    stage.current.visible = k > 0.001;
    stage.current.scale.setScalar(Math.max(0.001, k * SCALE));
  });
  const [ax, ay, az] = world.anchors.wallet;
  const cam = world.cameras.wallet.position;
  const yaw = Math.atan2(cam[0] - ax, cam[2] - az) + YAW_OFFSET;
  const simple = <SimpleWallet />;

  return (
    <group ref={group} position={[ax, ay, az]} rotation-y={yaw}>
      <group ref={stage}>
        <ContactShadow size={[6.4, 4.6]} opacity={0.34} />
        {world.models.wallet ? (
          <ModelBoundary fallback={simple}>
            <ModelWallet reduced={reduced} portrait={portrait} getWeight={() => weightOf(I, 1)} />
          </ModelBoundary>
        ) : (
          simple
        )}
      </group>
    </group>
  );
}

/* ------------------------------------------- yedek: kodla çizilen sade kart ve terminal */

function SimpleWallet() {
  const m = useMemo(
    () => ({
      body: new MeshStandardMaterial({ color: PALETTE.graphite, metalness: 0.35, roughness: 0.4 }),
      card: new MeshStandardMaterial({ color: PALETTE.graphiteInset, metalness: 0.3, roughness: 0.3 }),
      edge: flatMaterial(PALETTE.primary, 1, 2.2),
      light: flatMaterial(PALETTE.key),
    }),
    [],
  );
  return (
    <>
      <RoundedBox args={[3.5, 0.075, 2.22]} radius={0.03} position={[0, 0.16, 0]} material={m.body} />
      <RoundedBox args={[3.53, 0.012, 2.25]} radius={0.005} position={[0, 0.16, 0]} material={m.edge} />
      <RoundedBox args={[0.5, 1.1, 0.4]} radius={0.04} position={[1, 0.75, -0.3]} material={m.body} />
      <PaymentTerminal position={[1, 1.0, -0.08]} />
      <group position={[-0.4, 1.3, 0.3]}>
        <RoundedBox args={[1.15, 0.73, 0.03]} radius={0.014} material={m.card} />
        <mesh position={[0, -0.28, 0.017]} material={m.edge}>
          <planeGeometry args={[1.0, 0.012]} />
        </mesh>
        <mesh position={[-0.05, 0.08, 0.017]} material={m.light}>
          <planeGeometry args={[0.4, 0.03]} />
        </mesh>
      </group>
    </>
  );
}
