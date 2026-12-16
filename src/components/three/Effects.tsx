"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DepthTexture, HalfFloatType, Vector2, WebGLRenderTarget } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { world } from "@/content/site.config";
import { MotionBlurPass } from "./MotionBlurPass";
import { TRANSIT_SPEED, motion } from "./motion";
import { scrollState } from "./scroll-store";

const FX = world.effects;
const BLUR = world.transit.blur;

/**
 * Görüntü sonrası geçişler — yalnızca "high" seviyede ve hareket azaltılmamışken.
 * three.js'in kendi örnek geçişleriyle kurulur (ek paket yok): sahne yarı-kayan noktalı (HDR), 4x MSAA'lı
 * bir hedefe çizilir →
 *   1. hareket bulanıklığı (K25): yalnızca kamera duraklar arasında hareket ederken; durakta geçiş atlanır
 *   2. ışıma (bloom): eşik üstündeki parlaklıklar (veri hattı, LED'ler, ekranlar, metal yansımaları) taşar
 *   3. OutputPass: ton eşleme ve sRGB dönüşümü en sonda
 * Ayarlar: site.config.ts → world.effects, world.transit.blur.
 */
export function Effects() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  // İlk karelerde bulanıklık geçişi (etkisiz hâlde) çalıştırılır: gölgelendiricisi yükleme ekranı
  // kalkmadan derlenir, ilk geçişte derleme takılması olmaz.
  const warm = useRef(4);

  const { composer, blur } = useMemo(() => {
    // Bulanıklık her pikselin derinliğini okur: hedefe bir derinlik dokusu eklenir (MSAA derinliği ona çözülür)
    const target = new WebGLRenderTarget(2, 2, {
      type: HalfFloatType,
      samples: 4,
      depthTexture: BLUR > 0 ? new DepthTexture(2, 2) : null,
    });
    const c = new EffectComposer(gl, target);
    c.addPass(new RenderPass(scene, camera));
    const b = BLUR > 0 ? new MotionBlurPass(motion, BLUR) : null;
    if (b) c.addPass(b);
    c.addPass(new UnrealBloomPass(new Vector2(2, 2), FX.strength, FX.radius, FX.threshold));
    c.addPass(new OutputPass());
    return { composer: c, blur: b };
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);
  }, [composer, size.width, size.height, dpr]);

  useEffect(
    () => () => {
      blur?.dispose();
      composer.dispose();
    },
    [composer, blur],
  );

  // Öncelik 1: R3F kendi çizimini bırakır, kareyi bu geçiş zinciri çizer
  useFrame((_, delta) => {
    if (blur) {
      blur.enabled = warm.current > 0 || scrollState.velocity > TRANSIT_SPEED.from;
      if (warm.current > 0) warm.current--;
    }
    composer.render(delta);
  }, 1);
  return null;
}
