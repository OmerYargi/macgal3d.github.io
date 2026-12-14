"use client";

import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

/**
 * Ölçülü post-processing (yalnızca "high" seviyede):
 * - Bloom: yalnızca parlak (ışıyan) yüzeyler hafifçe taşar; eşik yüksek tutuldu.
 * - Vinyet: kenarları koyulaştırıp gözü merkeze çeker.
 * - ToneMapping: EffectComposer renderer'ın ton eşlemesini kapattığı için en sonda uygulanır.
 */
export function Effects() {
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <Bloom mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.2} intensity={0.85} radius={0.7} />
      <Vignette offset={0.25} darkness={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
