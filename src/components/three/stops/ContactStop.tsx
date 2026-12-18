"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { SpiralMark } from "../parts/ModelSpiralMark";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("contact");
const MARK_WIDTH = 3.3;
/**
 * Logonun duruşu (radyan): yana dönük durur ve az salınır. Tam önden bakışta sarımlar üst üste biner, spiral olduğu
 * anlaşılmaz; 0,5'ten fazla dönerse bu kez M okunmaz.
 */
const TURN = { rest: 0.34, swing: 0.13, lean: 0.1, tilt: 0.02 } as const;

/**
 * Durak 9 — İletişim: tüm veri hatları büyük 3D M logosunda birleşir.
 * Logo, otomat rafındaki bir spiraldir (Blender modeli, components/three/parts/ModelSpiralMark): sarımların kesiti
 * gerçek logonun dış hattıdır, yay döndükçe raftan bir ürün düşer.
 */
export function ContactStop() {
  const group = useStopGroup(I, 1.4);
  const float = useRef<Group>(null);
  const { reduced } = useQuality();
  const anchor = world.anchors.logo;
  const shadow = useRef<Mesh>(null);

  // Yanlardan ve yukarıdan logoya akan ek hatlar ("her şey tek noktada birleşir"). Hepsi rafın arkasındaki
  // motor panelinin ardında biter (spirali döndüren veri); hiçbirinin ucu boşlukta ya da logonun önünde görünmez.
  const feeds = useMemo<Vec3[][]>(() => {
    const [x, y, z] = anchor;
    return [
      [[x - 7, y - 2.4, z + 4], [x - 4, y - 0.6, z - 0.6], [x - 1.0, y - 0.5, z - 1.75]],
      [[x + 7, y - 1.6, z + 4], [x + 4, y + 0.2, z - 0.8], [x + 1.0, y - 0.5, z - 1.75]],
      [[x, y + 6, z - 4], [x + 0.6, y + 2.6, z - 3.0], [x, y - 0.5, z - 1.75]],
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
      float.current.rotation.y = TURN.rest + Math.sin(s.clock.elapsedTime * 0.35) * TURN.swing;
      float.current.rotation.x = TURN.lean + Math.sin(s.clock.elapsedTime * 0.27) * TURN.tilt;
    }
  });

  const glow = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <group ref={float} rotation={[TURN.lean, TURN.rest, 0]}>
          <SpiralMark width={MARK_WIDTH} getGlow={glow} reduced={reduced} />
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
