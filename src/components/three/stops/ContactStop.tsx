"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { SpiralMark } from "../parts/ModelSpiralMark";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { MARK, markMotor } from "../parts/stage-layout";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("contact");
const TURN = MARK.turn;

/**
 * Durak 9 — İletişim: tüm veri hatları tek bir motorda birleşir; motor, yandan bakınca "M" okunan otomat yayını döndürür
 * (Blender modeli, components/three/parts/ModelSpiralMark). Ölçü ve duruş: parts/stage-layout.ts → MARK.
 */
export function ContactStop() {
  const group = useStopGroup(I, 1.4);
  const float = useRef<Group>(null);
  const { reduced, portrait } = useQuality();
  const { width, shift } = portrait ? MARK.portrait : MARK.wide;
  const anchor = world.anchors.logo;
  const shadow = useRef<Mesh>(null);

  // Soldan, sağdan ve yukarıdan gelen ek hatlar ("her şey tek noktada birleşir"). Hepsi motorun içinde biter; sağdan
  // gelen hat M'nin arkasından dolaşır. Hiçbirinin ucu boşlukta ya da M'nin önünde görünmez.
  const feeds = useMemo<Vec3[][]>(() => {
    const [x, y, z] = anchor;
    const m = markMotor(portrait);
    return [
      [[x - 8, y - 2.4, z + 3], [m[0] - 2.2, m[1] + 0.3, m[2] - 0.9], m],
      [[x + 8, y - 0.6, z + 1], [x + 3.6, y + 0.5, z - 3.4], [x - 0.6, y + 0.1, z - 3.2], m],
      [[x - 3.5, y + 6, z - 5], [m[0] - 0.9, m[1] + 2.4, m[2] - 1.6], m],
    ];
  }, [anchor, portrait]);

  useFrame((s) => {
    // Logo, önceki duraktan bakıldığında görünmesin: yaklaştıkça sıfırdan büyür ("birleşme" hissi)
    const w = weightOf(I, 1);
    const grow = Math.max(0.001, w * w * (3 - 2 * w));
    if (float.current) float.current.scale.setScalar(grow);
    shadow.current?.scale.setScalar(grow);
    if (float.current && !reduced) {
      float.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.08;
      float.current.rotation.y = TURN.rest + Math.sin(s.clock.elapsedTime * 0.35) * TURN.swing;
      float.current.rotation.x = TURN.lean + Math.sin(s.clock.elapsedTime * 0.27) * TURN.tilt;
    }
  });

  const glow = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <group ref={float} rotation={[TURN.lean, TURN.rest, 0]}>
          <SpiralMark width={width} position-x={shift} getGlow={glow} reduced={reduced} />
        </group>
        {/* raf havada durur: gölgesi zeminde, geniş ve soluk */}
        <ContactShadow ref={shadow} size={[width * 2.4, width * 1.1]} opacity={0.2} position={[0, -anchor[1] + 0.004, 0]} />
      </group>
      {feeds.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.01} packets={4} packetSize={0.04} speed={0.18} tubeOpacity={0.6} getIntensity={glow} />
      ))}
    </group>
  );
}
