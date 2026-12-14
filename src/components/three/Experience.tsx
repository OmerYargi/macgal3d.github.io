"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import { world } from "@/content/site.config";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { World } from "./World";
import { BUDGET, QualityContext, detectTier, type Tier } from "./quality";
import { startScrollStore, subscribeScroll } from "./scroll-store";
import { PALETTE } from "./palette";

const REDUCED = "(prefers-reduced-motion: reduce)";
const PORTRAIT = "(max-aspect-ratio: 5/6)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** İlk kareler çizilince yükleme ekranını kaldırır. */
function ReadySignal() {
  const frames = useRef(0);
  useFrame((state) => {
    frames.current++;
    if (frames.current === 3) document.documentElement.dataset.scene = "ready";
    // frameloop="demand" (hareketi azalt) modunda kareler kendiliğinden çizilmez: ilk 3 kareyi biz isteriz
    else if (frames.current < 3) state.invalidate();
  });
  return null;
}

/** Hareketi azalt modunda (frameloop="demand") yalnızca kaydırma olunca yeni kare çizer. */
function InvalidateOnScroll() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => subscribeScroll(() => invalidate()), [invalidate]);
  return null;
}

export default function Experience() {
  const reduced = useMedia(REDUCED);
  const portrait = useMedia(PORTRAIT);
  const [tier, setTier] = useState<Tier>(() => detectTier());
  const [initialTier] = useState(tier);
  const budget = BUDGET[tier];
  const hero = world.cameras.hero;

  useEffect(() => startScrollStore(), []);

  return (
    <QualityContext.Provider value={{ tier, reduced, portrait }}>
      <Canvas
        dpr={budget.dpr}
        frameloop={reduced ? "demand" : "always"}
        gl={{
          // "high" seviyede kenar yumuşatmayı EffectComposer (multisampling) yapar
          antialias: initialTier === "low",
          alpha: false,
          stencil: false,
          powerPreference: "high-performance",
        }}
        camera={{ fov: 38, near: 0.1, far: 140, position: [...hero.position] }}
        performance={{ min: 0.5 }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.outputColorSpace = SRGBColorSpace;
        }}
      >
        <color attach="background" args={[PALETTE.night]} />
        <fog attach="fog" args={[PALETTE.night, 16, 46]} />

        {/* Kare hızı düşerse "low"a geç; sürekli dalgalanırsa low'da kal */}
        <PerformanceMonitor flipflops={3} onDecline={() => setTier("low")} onFallback={() => setTier("low")} />
        <AdaptiveDpr pixelated={false} />

        <Suspense fallback={null}>
          <World />
        </Suspense>

        <CameraRig />
        {tier === "high" && !reduced && <Effects />}
        <ReadySignal />
        {reduced && <InvalidateOnScroll />}
      </Canvas>
    </QualityContext.Provider>
  );
}
