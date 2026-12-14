"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { world } from "@/content/site.config";
import { MACHINE } from "../parts/VendingMachine";
import { glowMaterial } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("payment");
const CYCLE = 3.2; // sn: telefon yaklaşır → dokunur → onay → geri çekilir
const ORBIT = ["#00E4FC", "#00B3FF", "#ffffff", "#006BEF", "#00E4FC", "#7fd8ff"];

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/**
 * Durak 1 — Ödeme: telefon terminale dokunur, NFC halkaları yayılır, ekran onay verir.
 * Terminalin çevresinde 6 ödeme yöntemini temsil eden diskler yörüngede döner (logo yok, metin yok).
 */
export function PaymentStop() {
  const group = useStopGroup(I, 1.3);
  const { reduced } = useQuality();
  const m = world.anchors.machine;
  const origin: [number, number, number] = [m[0] + MACHINE.terminal[0], m[1] + MACHINE.terminal[1], m[2] + MACHINE.terminal[2]];

  const phone = useRef<Group>(null);
  const rings = useRef<(Mesh | null)[]>([]);
  const orbit = useRef<Group>(null);
  const content = useRef<Group>(null);

  const mats = useMemo(
    () => ({
      phone: new MeshStandardMaterial({ color: "#0d1426", metalness: 0.6, roughness: 0.3 }),
      phoneScreen: glowMaterial(PALETTE.sky, 1.1),
      ring: Array.from({ length: 3 }, () => new MeshBasicMaterial({ color: PALETTE.cyan.clone().multiplyScalar(2), transparent: true, opacity: 0, side: DoubleSide, toneMapped: false, depthWrite: false })),
      discs: ORBIT.map((c) => glowMaterial(c, 1.6)),
    }),
    [],
  );

  useFrame((s, delta) => {
    const w = weightOf(I);
    if (content.current) content.current.scale.setScalar(Math.max(0.001, ease(w)));
    const t = reduced ? 1.6 : s.clock.elapsedTime % CYCLE;

    // Telefon yolu: uzak (0) ↔ dokunma (1)
    const approach = t < 1.1 ? ease(t / 1.1) : t < 2.4 ? 1 : 1 - ease((t - 2.4) / 0.8);
    if (phone.current) {
      phone.current.position.set(0.2 * (1 - approach), -0.05 + 0.03 * (1 - approach), 0.07 + 0.3 * (1 - approach));
      phone.current.rotation.set(-0.25 * (1 - approach), -0.5 * (1 - approach), 0.15);
    }

    // NFC halkaları: dokunma anında sırayla genişleyip söner
    rings.current.forEach((r, i) => {
      if (!r) return;
      const local = (t - 1.0 - i * 0.22) / 0.9;
      const on = local > 0 && local < 1;
      const k = on ? local : 0;
      r.scale.setScalar(0.4 + k * 2.2);
      mats.ring[i].opacity = on ? (1 - k) * 0.85 * w : 0;
    });

    if (orbit.current && !reduced) orbit.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={group} position={origin}>
      <group ref={content}>
        {/* Telefon */}
        <group ref={phone}>
          <RoundedBox args={[0.075, 0.15, 0.009]} radius={0.008} smoothness={2} material={mats.phone} />
          <mesh position={[0, 0, 0.0052]} material={mats.phoneScreen}>
            <planeGeometry args={[0.066, 0.136]} />
          </mesh>
        </group>

        {/* NFC halkaları (terminal yüzüne paralel) */}
        {mats.ring.map((mat, i) => (
          <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[0, -0.01, 0.03]} material={mat}>
            <ringGeometry args={[0.09, 0.096, 64]} />
          </mesh>
        ))}

        {/* Ödeme yöntemleri yörüngesi */}
        <group rotation={[0.35, 0, -0.18]}>
          <group ref={orbit}>
            {mats.discs.map((mat, i) => {
              const a = (i / ORBIT.length) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34]} rotation-x={Math.PI / 2} material={mat}>
                  <cylinderGeometry args={[0.028, 0.028, 0.006, 24]} />
                </mesh>
              );
            })}
            <mesh rotation-x={Math.PI / 2} material={mats.ring[0]}>
              <ringGeometry args={[0.338, 0.341, 128]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
