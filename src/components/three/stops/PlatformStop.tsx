"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MeshStandardMaterial } from "three";
import { home, world } from "@/content/site.config";
import { glowMaterial, haloMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("platform");
/** Halkaların başlangıç (dağınık) ve bitiş (birleşmiş) eğimleri */
const RINGS = [
  { r: 1.25, from: [1.2, 0.2, 0.4], to: [1.35, 0, 0.0], offset: [-2.4, 0.9, 0.6] },
  { r: 1.55, from: [0.3, 1.0, -0.6], to: [1.35, 0, 0.35], offset: [2.4, -0.5, 0.2] },
  { r: 1.85, from: [-0.6, 0.4, 1.1], to: [1.35, 0, -0.35], offset: [0.2, 1.8, -1.2] },
] as const;

/**
 * Durak 6 — Tek platform: üç modül (ödeme, telemetri, stok) üç ayrı halkadır. Kamera yaklaştıkça
 * dağınık halkalar çekirdeğin etrafında birleşir: "üç modül, tek platform".
 * Halka renkleri site.config.ts → home.platform.modules'tan gelir.
 */
export function PlatformStop() {
  const group = useStopGroup(I, 1.4);
  const { reduced } = useQuality();
  const rings = useRef<(Group | null)[]>([]);
  const sats = useRef<(Group | null)[]>([]);
  const core = useRef<Group>(null);

  const mats = useMemo(() => {
    const wire = glowMaterial(PALETTE.cyan, 1.6, 0.35);
    wire.wireframe = true;
    return {
      wire,
      core: new MeshStandardMaterial({ color: "#1b2a4d", metalness: 0.8, roughness: 0.2, envMapIntensity: 1.6, flatShading: true }),
      inner: glowMaterial(PALETTE.sky, 2.4),
      halo: haloMaterial(PALETTE.blue, 0.6),
      rings: home.platform.modules.map((m) => glowMaterial(m.color, 1.8)),
      sats: home.platform.modules.map((m) => glowMaterial(m.color, 2.6)),
    };
  }, []);

  useFrame((s, delta) => {
    const w = weightOf(I, 1.2);
    const e = w * w * (3 - 2 * w);
    const t = reduced ? 0 : s.clock.elapsedTime;
    rings.current.forEach((g, i) => {
      if (!g) return;
      const R = RINGS[i];
      g.rotation.set(
        R.from[0] + (R.to[0] - R.from[0]) * e,
        R.from[1] + (R.to[1] - R.from[1]) * e + t * 0.05 * (i + 1),
        R.from[2] + (R.to[2] - R.from[2]) * e,
      );
      g.position.set(R.offset[0] * (1 - e), R.offset[1] * (1 - e), R.offset[2] * (1 - e));
      const sat = sats.current[i];
      if (sat) sat.rotation.z = t * (0.5 + i * 0.18) + i * 2;
    });
    if (core.current && !reduced) {
      core.current.rotation.y += delta * 0.15;
      core.current.rotation.x += delta * 0.05;
    }
    mats.inner.color.copy(PALETTE.sky).multiplyScalar(1.4 + e * 1.4);
  });

  return (
    <group ref={group} position={[...world.anchors.core]}>
      <group ref={core}>
        <mesh material={mats.core}>
          <icosahedronGeometry args={[0.62, 1]} />
        </mesh>
        <mesh material={mats.wire} scale={1.04}>
          <icosahedronGeometry args={[0.62, 1]} />
        </mesh>
      </group>
      <mesh material={mats.inner}>
        <sphereGeometry args={[0.28, 24, 16]} />
      </mesh>
      <mesh material={mats.halo}>
        <planeGeometry args={[5, 5]} />
      </mesh>
      {RINGS.map((R, i) => (
        <group key={i} ref={(el) => void (rings.current[i] = el)}>
          <mesh material={mats.rings[i]}>
            <torusGeometry args={[R.r, 0.014, 8, 160]} />
          </mesh>
          <group ref={(el) => void (sats.current[i] = el)}>
            <mesh position={[R.r, 0, 0]} material={mats.sats[i]}>
              <capsuleGeometry args={[0.07, 0.22, 6, 16]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
