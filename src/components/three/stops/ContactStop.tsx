"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { MMark3D } from "../parts/MMark3D";
import { FlowLine } from "../parts/FlowLine";
import { haloMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("contact");
const MARK_WIDTH = 2.8;

/**
 * Durak 8 — İletişim: tüm veri hatları birleşip büyük, ışıyan 3D M logosunu oluşturur.
 * Logo, gerçek logodaki 4 kapsül çizgiden birebir üretilir (components/three/parts/MMark3D).
 */
export function ContactStop() {
  const group = useStopGroup(I, 1.4);
  const float = useRef<Group>(null);
  const { reduced } = useQuality();
  const anchor = world.anchors.logo;
  const halo = useMemo(() => haloMaterial(PALETTE.blue, 0.75), []);
  const floor = useMemo(() => haloMaterial(PALETTE.sky, 0.5), []);

  // Yanlardan logoya akan ek hatlar ("her şey tek noktada birleşir")
  const feeds = useMemo<Vec3[][]>(() => {
    const [x, y, z] = anchor;
    return [
      [[x - 7, y - 2.4, z + 4], [x - 4, y - 0.6, z + 1.4], [x - 1.2, y - 0.4, z - 0.3]],
      [[x + 7, y - 1.6, z + 4], [x + 4, y + 0.2, z + 1.2], [x + 1.2, y - 0.2, z - 0.3]],
      [[x, y + 6, z - 4], [x + 0.6, y + 2.6, z - 1.6], [x, y + 0.4, z - 0.4]],
    ];
  }, [anchor]);

  useFrame((s) => {
    // Logo, önceki duraktan bakıldığında görünmesin: yaklaştıkça sıfırdan büyür ("birleşme" hissi)
    const w = weightOf(I, 1);
    if (float.current) float.current.scale.setScalar(Math.max(0.001, w * w * (3 - 2 * w)));
    if (float.current && !reduced) {
      float.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.08;
      float.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.35) * 0.12;
    }
  });

  const glow = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <mesh position={[0, 0, -1]} material={halo}>
          <planeGeometry args={[MARK_WIDTH * 2.4, MARK_WIDTH * 1.6]} />
        </mesh>
        <group ref={float}>
          <MMark3D width={MARK_WIDTH} getGlow={glow} />
        </group>
        <mesh rotation-x={-Math.PI / 2} position={[0, -anchor[1] + 0.01, 0]} material={floor}>
          <planeGeometry args={[8, 5]} />
        </mesh>
      </group>
      {feeds.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.01} packets={4} packetSize={0.04} speed={0.18} tubeOpacity={0.5} getIntensity={glow} />
      ))}
    </group>
  );
}
