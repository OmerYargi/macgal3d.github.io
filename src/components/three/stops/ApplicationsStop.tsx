"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { MeshBasicMaterial, MeshStandardMaterial } from "three";
import { world } from "@/content/site.config";
import { ContactShadow } from "../parts/ContactShadow";
import { ModelApplications } from "../parts/ModelApplications";
import { ModelBoundary } from "../parts/ModelMachine";
import { flatMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("applications");
const RADIUS = 1.65;

type Mats = { body: MeshStandardMaterial; dark: MeshStandardMaterial; glow: MeshBasicMaterial; term: MeshBasicMaterial; soft: MeshBasicMaterial };

/**
 * Durak 8 — Uygulama alanları: koyu bir döner tabla üzerinde 6 self-servis cihaz
 * (otomat, araç yıkama, şarj istasyonu, kahve makinesi, su dolum, bahşiş noktası).
 * Her birinde bir MOBVEND terminali vardır. Sıra site.config.ts'deki listeyle aynıdır.
 * Cihazlar Blender modelidir (parts/ModelApplications); `world.models.applications` boşsa ya da dosya
 * yüklenemezse aşağıdaki sade maketler gösterilir.
 */
export function ApplicationsStop() {
  const group = useStopGroup(I, 1.4);
  const table = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const { reduced } = useQuality();

  useFrame((_, delta) => {
    const w = weightOf(I, 1.2);
    if (table.current) {
      if (!reduced) table.current.rotation.y += delta * 0.16;
      table.current.scale.setScalar(0.6 + 0.4 * w);
    }
    shadow.current?.scale.setScalar(0.6 + 0.4 * w);
  });

  const simple = <SimpleTable />;
  return (
    <group ref={group} position={[...world.anchors.turntable]}>
      <ContactShadow ref={shadow} size={[7.6, 7.6]} opacity={0.3} />
      <group ref={table}>
        {world.models.applications ? (
          <ModelBoundary fallback={simple}>
            <ModelApplications reduced={reduced} />
          </ModelBoundary>
        ) : (
          simple
        )}
      </group>
    </group>
  );
}

/* ------------------------------------------- yedek: kodla çizilen sade tabla ve maketler */

function SimpleTable() {
  const mats = useMemo<Mats & { disc: MeshStandardMaterial; rim: MeshBasicMaterial }>(
    () => ({
      body: new MeshStandardMaterial({ color: PALETTE.clay, metalness: 0.1, roughness: 0.6, envMapIntensity: 0.9 }),
      dark: new MeshStandardMaterial({ color: PALETTE.steel, metalness: 0.1, roughness: 0.6, envMapIntensity: 0.8 }),
      glow: flatMaterial(PALETTE.line),
      term: flatMaterial(PALETTE.primary, 1, 2.6),
      soft: flatMaterial(PALETTE.primaryOnDark, 0.85),
      disc: new MeshStandardMaterial({ color: PALETTE.graphite, metalness: 0.35, roughness: 0.45, envMapIntensity: 1 }),
      rim: flatMaterial(PALETTE.line, 0.4),
    }),
    [],
  );

  const items = [VendingMini, CarWash, EvCharger, Coffee, WaterFill, TipPoint];

  return (
    <>
      <mesh position={[0, 0.05, 0]} material={mats.disc}>
          <cylinderGeometry args={[2.4, 2.45, 0.1, 96]} />
      </mesh>
      <mesh position={[0, 0.102, 0]} rotation-x={-Math.PI / 2} material={mats.rim}>
          <ringGeometry args={[2.3, 2.312, 128]} />
      </mesh>
      {items.map((Item, i) => {
          const a = (i / items.length) * Math.PI * 2;
          return (
            <group key={i} position={[Math.sin(a) * RADIUS, 0.1, Math.cos(a) * RADIUS]} rotation-y={a}>
              <Item m={mats} />
            </group>
          );
      })}
    </>
  );
}

/* --------------------------------------------------------- silüetler (ön yüz +Z) */

function Term({ m, y, z, x = 0 }: { m: Mats; y: number; z: number; x?: number }) {
  return (
    <mesh position={[x, y, z]} material={m.term}>
      <planeGeometry args={[0.07, 0.09]} />
    </mesh>
  );
}

function VendingMini({ m }: { m: Mats }) {
  return (
    <group>
      <RoundedBox args={[0.6, 1.25, 0.5]} radius={0.03} position={[0, 0.625, 0]} material={m.body} />
      <mesh position={[-0.08, 0.72, 0.252]} material={m.dark}>
        <planeGeometry args={[0.36, 0.8]} />
      </mesh>
      <mesh position={[0, 1.2, 0.252]} material={m.glow}>
        <planeGeometry args={[0.5, 0.012]} />
      </mesh>
      <Term m={m} x={0.19} y={0.8} z={0.253} />
    </group>
  );
}

function CarWash({ m }: { m: Mats }) {
  return (
    <group>
      {/* portal */}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.6, 0]} material={m.body}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, 0]} material={m.body}>
        <boxGeometry args={[1.08, 0.1, 0.12]} />
      </mesh>
      {/* su ışıkları */}
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <mesh key={x} position={[x, 1.0, 0]} material={m.soft}>
          <boxGeometry args={[0.012, 0.3, 0.012]} />
        </mesh>
      ))}
      {/* araç */}
      <RoundedBox args={[0.7, 0.2, 0.36]} radius={0.06} position={[0, 0.18, 0]} rotation-y={Math.PI / 2} material={m.dark} />
      <RoundedBox args={[0.4, 0.16, 0.32]} radius={0.06} position={[0, 0.33, 0]} rotation-y={Math.PI / 2} material={m.dark} />
      <Term m={m} x={0.5} y={0.75} z={0.045} />
    </group>
  );
}

function EvCharger({ m }: { m: Mats }) {
  return (
    <group>
      <RoundedBox args={[0.34, 1.15, 0.22]} radius={0.05} position={[0, 0.575, 0]} material={m.body} />
      <mesh position={[0, 0.9, 0.112]} material={m.dark}>
        <planeGeometry args={[0.22, 0.2]} />
      </mesh>
      <mesh position={[0.2, 0.55, 0.06]} rotation-z={Math.PI / 2} material={m.glow}>
        <torusGeometry args={[0.16, 0.014, 8, 32, Math.PI]} />
      </mesh>
      <Term m={m} y={0.62} z={0.113} />
    </group>
  );
}

function Coffee({ m }: { m: Mats }) {
  return (
    <group>
      <RoundedBox args={[0.5, 1.4, 0.45]} radius={0.04} position={[0, 0.7, 0]} material={m.body} />
      <mesh position={[0, 1.05, 0.227]} material={m.dark}>
        <planeGeometry args={[0.36, 0.32]} />
      </mesh>
      <mesh position={[0, 0.5, 0.15]} material={m.dark}>
        <boxGeometry args={[0.24, 0.3, 0.16]} />
      </mesh>
      <mesh position={[0, 0.44, 0.17]} material={m.glow}>
        <cylinderGeometry args={[0.04, 0.032, 0.09, 16]} />
      </mesh>
      <Term m={m} x={0.15} y={0.78} z={0.228} />
    </group>
  );
}

function WaterFill({ m }: { m: Mats }) {
  return (
    <group>
      <RoundedBox args={[0.55, 1.3, 0.4]} radius={0.04} position={[0, 0.65, 0]} material={m.body} />
      <mesh position={[0, 0.52, 0.12]} material={m.dark}>
        <boxGeometry args={[0.36, 0.44, 0.18]} />
      </mesh>
      <mesh position={[0, 0.72, 0.18]} material={m.body}>
        <cylinderGeometry args={[0.025, 0.025, 0.1, 12]} />
      </mesh>
      <mesh position={[0, 0.48, 0.17]} material={m.soft}>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 16]} />
      </mesh>
      <Term m={m} x={0.16} y={1.0} z={0.202} />
    </group>
  );
}

function TipPoint({ m }: { m: Mats }) {
  return (
    <group>
      <mesh position={[0, 0.5, 0]} material={m.body}>
        <cylinderGeometry args={[0.03, 0.04, 1.0, 16]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={m.body}>
        <cylinderGeometry args={[0.18, 0.2, 0.04, 24]} />
      </mesh>
      <RoundedBox args={[0.2, 0.26, 0.05]} radius={0.015} position={[0, 1.1, 0]} rotation-x={-0.3} material={m.dark} />
      <mesh position={[0, 1.1, 0.03]} rotation-x={-0.3} material={m.term}>
        <planeGeometry args={[0.15, 0.19]} />
      </mesh>
      <mesh position={[0.2, 1.32, 0.05]} rotation={[Math.PI / 2, 0, 0.4]} material={m.glow}>
        <cylinderGeometry args={[0.05, 0.05, 0.01, 24]} />
      </mesh>
    </group>
  );
}
