"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { SpiralMark } from "../parts/ModelSpiralMark";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { MARK } from "../parts/stage-layout";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("contact");

/**
 * Durak 9 — İletişim: otomat rafında dört spiral birleşip mavi "M" olur
 * (Blender modeli, components/three/parts/ModelSpiralMark). Veri hatları arkasından geçer.
 */
export function ContactStop() {
  const group = useStopGroup(I, 1.4);
  const float = useRef<Group>(null);
  const { reduced, portrait } = useQuality();
  const { width, aside } = portrait ? MARK.portrait : MARK.wide;
  const anchor = world.anchors.logo;
  const shadow = useRef<Mesh>(null);

  // M'nin arkasından geçen ek hat: iki ucu da ekranın dışındadır, hiçbir yerde boşlukta bitmez
  const feed = useMemo<Vec3[]>(() => {
    const [x, y, z] = anchor;
    return [[x - 28, y - 3.2, z - 5], [x - 5, y - 0.2, z - 6], [x + 5, y + 1.6, z - 6.5], [x + 28, y - 1.5, z - 6]];
  }, [anchor]);

  useFrame((s) => {
    // Logo, önceki duraktan bakıldığında görünmesin: yaklaştıkça sıfırdan büyür ("birleşme" hissi)
    const w = weightOf(I, 1);
    const grow = Math.max(0.001, w * w * (3 - 2 * w));
    if (float.current) float.current.scale.setScalar(grow);
    shadow.current?.scale.setScalar(grow);
    if (float.current && !reduced) {
      float.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.08;
    }
  });

  const glow = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <group ref={float} rotation-x={MARK.lean}>
          <SpiralMark width={width} aside={aside} getGlow={glow} reduced={reduced} />
        </group>
        {/* tepsi havada durur: gölgesi zeminde, geniş ve soluk */}
        <ContactShadow ref={shadow} size={[width * 2, width * 1.4]} opacity={0.2} position={[0, -anchor[1] + 0.004, 0]} />
      </group>
      <FlowLine points={feed} radius={0.01} packets={5} packetSize={0.04} speed={0.08} tubeOpacity={0.6} getIntensity={glow} />
    </group>
  );
}
