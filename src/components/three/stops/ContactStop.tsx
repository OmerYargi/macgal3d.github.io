"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { MMark3D } from "../parts/MMark3D";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("contact");
const MARK_WIDTH = 2.8;

/**
 * Durak 8 — İletişim: tüm veri hatları büyük 3D M logosunda birleşir.
 * Logo, gerçek logodaki 4 kapsül çizgiden birebir üretilir (components/three/parts/MMark3D).
 */
export function ContactStop() {
  const group = useStopGroup(I, 1.4);
  const float = useRef<Group>(null);
  const { reduced } = useQuality();
  const anchor = world.anchors.logo;
  const shadow = useRef<Mesh>(null);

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
    const grow = Math.max(0.001, w * w * (3 - 2 * w));
    if (float.current) float.current.scale.setScalar(grow);
    shadow.current?.scale.setScalar(grow);
    if (float.current && !reduced) {
      float.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.08;
      float.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.35) * 0.12;
    }
  });

  const glow = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <group ref={float}>
          <MMark3D width={MARK_WIDTH} getGlow={glow} />
        </group>
        {/* logo havada durur: gölgesi zeminde, geniş ve soluk */}
        <ContactShadow ref={shadow} size={[MARK_WIDTH * 2.2, MARK_WIDTH * 1.1]} opacity={0.2} position={[0, -anchor[1] + 0.004, 0]} />
      </group>
      {feeds.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.01} packets={4} packetSize={0.04} speed={0.18} tubeOpacity={0.6} getIntensity={glow} />
      ))}
    </group>
  );
}
