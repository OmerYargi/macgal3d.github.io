"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Matrix4 } from "three";
import { scrollState } from "./scroll-store";
import { useQuality } from "./quality";

/**
 * Kameranın kareden kareye hareketi (bkz. docs/DECISIONS.md → K25).
 *
 * Hareket bulanıklığı (MotionBlurPass) ve hız izleri (Dust) aynı soruyu sorar: "bu nokta bir önceki karede
 * ekranın neresindeydi?" Cevap için önceki karenin projeksiyon × görünüm matrisi gerekir. Burada tek yerde
 * tutulur; gölgelendiriciler aşağıdaki nesneleri doğrudan uniform olarak kullanır (kopyalama yok).
 */

/** Pozlama süresi: 24 kare/sn'de 180° deklanşör = 1/48 sn. Bulanıklık, ekranın kare hızından bağımsızdır. */
const EXPOSURE = 1 / 48;
/** Geçiş zarfı: ilerleme hızı (durak/sn) bu aralıkta 0 → 1. Durakta dinlenirken efektler tamamen kapalıdır. */
export const TRANSIT_SPEED = { from: 0.035, full: 0.24 } as const;

export const motion = {
  /** Önceki çizilen karenin projeksiyon × görünüm matrisi (dünya → kırpma uzayı) */
  uPrevViewProj: { value: new Matrix4() },
  /** Bu karenin kırpma uzayı → önceki karenin kırpma uzayı (ekran pikselinden geriye bakmak için) */
  uReproject: { value: new Matrix4() },
  /** Pozlama süresi / kare süresi × geçiş zarfı. 0 = bulanıklık ve iz yok. */
  uShutter: { value: 0 },
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Sahne her çizildiğinde matrisleri günceller. Sahnenin kendi çizim kancaları kullanılır: kamera matrisi
 * tam o karede kullanılan matristir (useFrame sırasına bağlı bir kare gecikme olmaz).
 */
export function MotionTracker() {
  const scene = useThree((s) => s.scene);
  const { reduced } = useQuality();

  useEffect(() => {
    const current = new Matrix4();
    const inverse = new Matrix4();
    let primed = false;
    let last = 0;
    /** Yumuşatılmış kare süresi: tek tek karelerin süre oynaması bulanıklığı titretmesin */
    let frame = 1 / 60;
    const before = scene.onBeforeRender;
    const after = scene.onAfterRender;

    scene.onBeforeRender = (_renderer, _scene, camera) => {
      current.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      // Uzun bir aradan sonra (sekme arkadaydı, panel açıktı) önceki kare geçersizdir: baştan başla
      if (!primed || dt > 0.25) {
        motion.uPrevViewProj.value.copy(current);
        primed = true;
      } else {
        frame += (Math.min(0.05, Math.max(1 / 240, dt)) - frame) * 0.12;
      }
      motion.uReproject.value.multiplyMatrices(motion.uPrevViewProj.value, inverse.copy(current).invert());
      const envelope = reduced ? 0 : smoothstep(TRANSIT_SPEED.from, TRANSIT_SPEED.full, scrollState.velocity);
      motion.uShutter.value = (EXPOSURE / frame) * envelope;
    };
    scene.onAfterRender = () => {
      motion.uPrevViewProj.value.copy(current);
    };
    return () => {
      scene.onBeforeRender = before;
      scene.onAfterRender = after;
      motion.uShutter.value = 0;
    };
  }, [scene, reduced]);

  return null;
}
