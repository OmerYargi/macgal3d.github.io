"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, MathUtils, MeshBasicMaterial, type Group, type Mesh } from "three";
import { world } from "@/content/site.config";
import { CreditCard } from "../parts/CreditCard";
import { PAVO_SCREEN } from "../parts/PavoTerminal";
import { PAYMENT } from "../parts/payment-cycle";
import { MACHINE } from "../parts/VendingMachine";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("payment");

/**
 * Kartın iki duruşu, PAVO ekranının merkezine göre (metre, radyan): beklerken cihazın sağında ve önünde, okunurken ekranın
 * alt yarısının önünde. Üst yarı açık kalır: onay işareti orada belirir (PavoTerminal).
 */
const REST = {
  wide: { position: [0.152, 0.012, 0.1], rotation: [-0.12, 0.42, -0.1] },
  portrait: { position: [0.105, 0.03, 0.1], rotation: [-0.12, 0.3, -0.12] },
} as const;
const TAP = { position: [0.006, -0.031, 0.0075], rotation: [-0.1, 0.02, 0.07] } as const;
/** Yaklaşırken çizdiği yayın yüksekliği (m): kart cihazın kenarına sürtünmeden önden dolaşır */
const ARC = 0.045;

/** NFC halkası: ilk yarıçapı (m), kaç kat büyüdüğü, süresi ve halkaların arası (sn) */
const RING = { radius: 0.02, grow: 3.4, time: 0.85, gap: 0.2 } as const;

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/** Kartın yolu: 0 = beklerken, 1 = okunurken */
function approachAt(t: number) {
  if (t < PAYMENT.approach) return 0;
  if (t < PAYMENT.touch) return ease((t - PAYMENT.approach) / (PAYMENT.touch - PAYMENT.approach));
  if (t < PAYMENT.leave) return 1;
  if (t < PAYMENT.back) return 1 - ease((t - PAYMENT.leave) / (PAYMENT.back - PAYMENT.leave));
  return 0;
}

/**
 * Durak 1 — Ödeme (K41): temassız kredi kartı, otomatın üzerindeki PAVO cihazına okutulur; NFC halkaları yayılır ve cihazın
 * ekranı onay verir. Onayı HeroStop'taki otomatın satış döngüsü gösterir; ikisi aynı saati okur (parts/payment-cycle.ts).
 * Desteklenen ödeme yöntemleri HTML katmanında logolarıyla gösterilir.
 */
export function PaymentStop() {
  const group = useStopGroup(I, 1.3);
  const { reduced, portrait } = useQuality();
  const m = world.anchors.machine;
  const s = world.models.machineSpec.terminalScale;
  const origin: [number, number, number] = [
    m[0] + MACHINE.terminal[0] + PAVO_SCREEN.center[0] * s,
    m[1] + MACHINE.terminal[1] + PAVO_SCREEN.center[1] * s,
    m[2] + MACHINE.terminal[2] + PAVO_SCREEN.center[2] * s,
  ];

  const card = useRef<Group>(null);
  const rings = useRef<(Mesh | null)[]>([]);

  const ringMats = useMemo(
    () =>
      Array.from(
        { length: 3 },
        () =>
          new MeshBasicMaterial({
            color: PALETTE.primaryOnDark.clone().multiplyScalar(2.2),
            transparent: true,
            opacity: 0,
            side: DoubleSide,
            toneMapped: false,
            depthWrite: false,
          }),
      ),
    [],
  );

  useFrame((state) => {
    const w = weightOf(I);
    const time = state.clock.elapsedTime;
    const t = reduced ? PAYMENT.still : time % PAYMENT.cycle;

    if (card.current) {
      const k = approachAt(t);
      const rest = portrait ? REST.portrait : REST.wide;
      const mix = (a: number, b: number) => MathUtils.lerp(a, b, k);
      // Beklerken hafifçe süzülür; okunurken sabittir
      const float = reduced ? 0 : (1 - k) * Math.sin(time * 1.7) * 0.0025;
      card.current.position.set(
        mix(rest.position[0], TAP.position[0]),
        mix(rest.position[1], TAP.position[1]) + float,
        mix(rest.position[2], TAP.position[2]) + ARC * Math.sin(Math.PI * k) * (1 - k),
      );
      card.current.rotation.set(
        mix(rest.rotation[0], TAP.rotation[0]),
        mix(rest.rotation[1], TAP.rotation[1]),
        mix(rest.rotation[2], TAP.rotation[2]),
      );
      // Durağa yaklaşırken belirir, uzaklaşırken küçülüp kaybolur
      card.current.scale.setScalar(Math.max(0.001, ease(w)));
    }

    // NFC halkaları: okunma anında sırayla genişleyip söner
    rings.current.forEach((r, i) => {
      if (!r) return;
      const local = (t - PAYMENT.touch + 0.1 - i * RING.gap) / RING.time;
      const on = local > 0 && local < 1;
      const k = on ? local : 0;
      r.scale.setScalar(1 + k * RING.grow);
      ringMats[i].opacity = on ? (1 - k) * 0.9 * w : 0;
    });
  });

  return (
    <group ref={group} position={origin} scale={s}>
      <group ref={card}>
        <CreditCard />
      </group>
      {/* NFC halkaları: kart ile ekran arasından, cihazın yüzüne paralel yayılır */}
      {ringMats.map((mat, i) => (
        <mesh key={i} ref={(el) => void (rings.current[i] = el)} position={[TAP.position[0], TAP.position[1], 0.004]} material={mat}>
          <ringGeometry args={[RING.radius, RING.radius * 1.06, 64]} />
        </mesh>
      ))}
    </group>
  );
}
