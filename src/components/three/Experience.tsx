"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { NeutralToneMapping } from "three";
import { world } from "@/content/site.config";
import { CameraRig } from "./CameraRig";
import { World } from "./World";
import { BUDGET, QualityContext, detectTier, type Tier } from "./quality";
import { startScrollStore, subscribeScroll } from "./scroll-store";
import { PALETTE } from "./palette";

const REDUCED = "(prefers-reduced-motion: reduce)";
/** "Yan yana" yerleşim koşulu — globals.css'teki `wide:` varyantıyla AYNI olmalı (birlikte değiştirin). */
const WIDE = "(min-width: 64rem) and (min-aspect-ratio: 5/6)";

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
  // Yerleşim üst üsteyken (telefon, dikey tablet/monitör) kameralar `mobilePosition` / `mobileTarget` kullanır
  const portrait = !useMedia(WIDE);
  const [tier, setTier] = useState<Tier>(() => detectTier());
  const budget = BUDGET[tier];
  const hero = world.cameras.hero;

  useEffect(() => startScrollStore(), []);

  return (
    <QualityContext.Provider value={{ tier, reduced, portrait }}>
      <Canvas
        dpr={budget.dpr}
        frameloop={reduced ? "demand" : "always"}
        gl={{
          antialias: true,
          alpha: false,
          stencil: false,
          powerPreference: "high-performance",
          // Ürün stüdyosu: renkler olduğu gibi kalsın (ACES açık tonları grileştirir ve kontrastı artırır)
          toneMapping: NeutralToneMapping,
        }}
        camera={{ fov: 38, near: 0.1, far: 140, position: [...hero.position] }}
        performance={{ min: 0.5 }}
      >
        {/* Zemin ve sis sayfa zeminiyle aynı renk: tuvalin kenarı görünmez, uzak nesneler zemine erir */}
        <color attach="background" args={[PALETTE.paper]} />
        <fog attach="fog" args={[PALETTE.paper, 15, 46]} />

        {/* Kare hızı düşerse "low"a geç; sürekli dalgalanırsa low'da kal */}
        <PerformanceMonitor flipflops={3} onDecline={() => setTier("low")} onFallback={() => setTier("low")} />
        <AdaptiveDpr pixelated={false} />

        <Suspense fallback={null}>
          <World />
        </Suspense>

        <CameraRig />
        <ReadySignal />
        {reduced && <InvalidateOnScroll />}
      </Canvas>
    </QualityContext.Provider>
  );
}
