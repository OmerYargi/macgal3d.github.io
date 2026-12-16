"use client";

import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ACESFilmicToneMapping, Color, HalfFloatType, WebGLRenderTarget, type Fog } from "three";
import { world } from "@/content/site.config";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { MotionTracker } from "./motion";
import { World } from "./World";
import { BUDGET, QualityContext, detectTier, type Tier } from "./quality";
import { scrollState, startScrollStore, subscribeFrame } from "./scroll-store";
import { STOP_ORDER } from "./stops";
import { getLoad, getOverlay, markReady, setLoad, subscribeLoad, subscribeOverlay } from "./ui-store";
import { PALETTE } from "./palette";

const REDUCED = "(prefers-reduced-motion: reduce)";
/** Geniş (yatay) ekran koşulu — globals.css'teki `wide:` varyantıyla AYNI olmalı (birlikte değiştirin). */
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

/**
 * Atmosfer: her durağın zemin/sis tonu, sis mesafesi ve pozlaması (site.config.ts → world.looks).
 * Kamera ilerledikçe komşu iki durak arasında yumuşakça geçilir.
 */
function Look() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const looks = useMemo(() => STOP_ORDER.map((k) => ({ ...world.looks[k], color: new Color(world.looks[k].tint) })), []);

  useFrame(() => {
    const last = looks.length - 1;
    const p = Math.min(last, Math.max(0, scrollState.progress));
    const i = Math.min(last, Math.floor(p));
    const j = Math.min(last, i + 1);
    const f = p - i;
    const a = looks[i];
    const b = looks[j];
    const bg = scene.background as Color | null;
    const fog = scene.fog as Fog | null;
    if (bg?.isColor) bg.copy(a.color).lerp(b.color, f);
    if (fog) {
      if (bg?.isColor) fog.color.copy(bg);
      fog.near = a.fog[0] + (b.fog[0] - a.fog[0]) * f;
      fog.far = a.fog[1] + (b.fog[1] - a.fog[1]) * f;
    }
    gl.toneMappingExposure = a.exposure + (b.exposure - a.exposure) * f;
  });
  return null;
}

/**
 * Hazır sinyali. İlk kareler çizildikten sonra sahnedeki TÜM malzemelerin gölgelendiricileri
 * (gizli durakların da) önceden derlenir: kamera yeni bir durağa vardığında derleme takılması olmaz.
 * Derleme bitince yükleme ekranı kalkar.
 * `hdr`: ışıma (Effects) açıkken sahne HDR bir hedefe çizilir; programlar o hedefe göre derlenmelidir.
 */
function Ready({ hdr }: { hdr: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const frames = useRef(0);
  const phase = useRef<"warm" | "compiling" | "settle" | "done">("warm");

  useEffect(() => {
    setLoad(0.6);
  }, []);

  useFrame((state) => {
    if (phase.current === "done") return;
    frames.current++;
    // frameloop="demand" / "never" modunda kareler kendiliğinden gelmez: hazır olana dek biz isteriz
    state.invalidate();

    if (phase.current === "warm" && frames.current >= 3) {
      phase.current = "compiling";
      setLoad(0.75);
      const finish = () => {
        setLoad(0.95);
        frames.current = 0;
        phase.current = "settle";
      };
      try {
        let tmp: WebGLRenderTarget | null = null;
        const prev = gl.getRenderTarget();
        if (hdr) {
          tmp = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
          gl.setRenderTarget(tmp);
        }
        // compile() eşzamanlı başlar (program anahtarları o an bağlı hedefe göre hesaplanır), bitişi beklenir
        const done = gl.compileAsync(scene, camera);
        if (hdr) gl.setRenderTarget(prev);
        const end = () => {
          tmp?.dispose();
          finish();
        };
        done.then(end, end);
      } catch {
        finish();
      }
    } else if (phase.current === "settle" && frames.current >= 2) {
      phase.current = "done";
      markReady();
    }
  });
  return null;
}

/**
 * Kare hızı bekçisi (bkz. docs/DECISIONS.md → K25). Kalite yalnızca kare hızı KAZANDIRIYORSA düşer:
 *   1. izle — "high" seviyede 3 sn boyunca ortanca kare hızı tabanın altındaysa "low"a geç,
 *   2. sına — "low"da 3 sn daha ölç. Kare hızı en az %20 arttıysa orada kal (cihaz gerçekten zorlanıyordu).
 *             Artmadıysa yavaşlığın nedeni çizim yükü değildir (tarayıcı, arkadaki / örtülü pencerede ya da pil
 *             tasarrufunda kareleri kısar) → "high"a dön ve bir daha karışma.
 *             Sınama yarıda kesilirse (sekme gizlendi, kareler durdu) sonuç geçersizdir: "high"a dön, bir kez
 *             daha izle.
 * Sekme görünmezken ve pencere odakta değilken kareler sayılmaz; uzun bir aradan sonra ölçüm baştan başlar.
 *
 * drei'nin PerformanceMonitor'ı yalnızca kare aralığına bakar ve geri dönüşü yoktur: kareleri kısılan bir
 * pencerede sahneyi kalıcı olarak "low"a indiriyor; ışıma ve hareket bulanıklığı sayfa yenilenene dek
 * gelmiyordu. Taban drei'nin varsayılanıyla aynıdır: 100 Hz üstü ekranda 60, diğerlerinde 40 kare/sn.
 */
function TierMonitor({ tier, onChange }: { tier: Tier; onChange: (tier: Tier) => void }) {
  const s = useRef({
    phase: "watch" as "watch" | "probe" | "done",
    last: 0,
    start: 0,
    frames: 0,
    samples: [] as number[],
    refresh: 0,
    base: 0,
    /** seviye değişiminden sonra atılacak ölçüm sayısı (gölgelendiriciler yeniden derlenir) */
    skip: 0,
    /** kaç kez "low"a inildi */
    declines: 0,
  });

  useFrame(() => {
    const st = s.current;
    if (st.phase === "done" || (st.phase === "watch" && tier === "low")) return;
    const now = performance.now();
    const gap = now - st.last;
    st.last = now;
    const away = document.visibilityState !== "visible" || !document.hasFocus();
    if (away || gap > 250) {
      // ölçüm penceresini baştan başlat
      st.start = now;
      st.frames = 0;
      st.samples.length = 0;
      // Sınama sırasında koşullar değiştiyse (gizlendi, odak gitti, kareler 1 sn'den uzun durdu) karşılaştırma
      // anlamsızdır: yüksek seviyeye dön. İkinci kez olursa bırak.
      if (st.phase === "probe" && (away || gap > 1000)) {
        st.phase = st.declines >= 2 ? "done" : "watch";
        onChange("high");
      }
      return;
    }
    st.frames++;
    const span = now - st.start;
    if (span < 500) return;
    const fps = (st.frames * 1000) / span;
    st.start = now;
    st.frames = 0;
    if (st.skip > 0) {
      st.skip--;
      return;
    }
    st.refresh = Math.max(st.refresh, fps);
    st.samples.push(fps);
    if (st.samples.length < 6) return;
    const sorted = st.samples.slice().sort((a, b) => a - b);
    const median = (sorted[2] + sorted[3]) / 2;
    st.samples.length = 0;

    if (st.phase === "watch") {
      if (median < (st.refresh > 100 ? 60 : 40)) {
        st.base = median;
        st.phase = "probe";
        st.skip = 2;
        st.declines++;
        onChange("low");
      }
    } else {
      st.phase = "done";
      if (median < st.base * 1.2) onChange("high");
    }
  });
  return null;
}

/** "Hareketi azalt" modunda (frameloop="demand") yalnızca ilerleme değişince yeni kare çizer. */
function InvalidateOnProgress() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => subscribeFrame(() => invalidate()), [invalidate]);
  return null;
}

export default function Experience() {
  const reduced = useMedia(REDUCED);
  // Dikey / dar ekranda (telefon, dikey tablet) kameralar `mobilePosition` / `mobileTarget` kullanır
  const portrait = !useMedia(WIDE);
  const [tier, setTier] = useState<Tier>(() => detectTier());
  const budget = BUDGET[tier];
  const hero = world.cameras.hero;
  const fx = world.effects.enabled && tier === "high" && !reduced;

  // Panel ya da menü açıkken sahne görünmez: çizimi durdur (pil ve ekran kartı boşa çalışmasın)
  const overlayOpen = useSyncExternalStore(subscribeOverlay, () => getOverlay() !== null, () => false);
  const ready = useSyncExternalStore(subscribeLoad, () => getLoad() >= 1, () => false);
  const paused = overlayOpen && ready;

  useEffect(() => startScrollStore(), []);

  return (
    <QualityContext.Provider value={{ tier, reduced, portrait }}>
      <Canvas
        dpr={budget.dpr}
        frameloop={paused ? "never" : reduced ? "demand" : "always"}
        gl={{
          antialias: true,
          alpha: false,
          stencil: false,
          powerPreference: "high-performance",
          // Karanlık sahne: parlak uçlar yumuşakça yuvarlansın (filmik eğri)
          toneMapping: ACESFilmicToneMapping,
        }}
        camera={{ fov: portrait ? world.lens.fovPortrait : world.lens.fov, near: 0.1, far: 160, position: [...hero.position] }}
      >
        {/* Zemin ve sis sayfa zeminiyle aynı ton: tuvalin kenarı görünmez, uzak nesneler boşluğa erir */}
        <color attach="background" args={[PALETTE.void]} />
        <fog attach="fog" args={[PALETTE.void, world.looks.hero.fog[0], world.looks.hero.fog[1]]} />
        <Look />

        {/* Kare hızı kalıcı olarak düşerse "low"a geç (ışıma kapanır, parçacık azalır) — ama yalnızca bu
            gerçekten kare hızı kazandırıyorsa; kazandırmıyorsa geri dön (bkz. TierMonitor). */}
        <TierMonitor tier={tier} onChange={setTier} />

        <Suspense fallback={null}>
          <World />
          <Ready hdr={fx} />
        </Suspense>

        <CameraRig />
        {/* Kameranın kareden kareye hareketi: hareket bulanıklığı ve toz izleri bunu okur (K25) */}
        <MotionTracker />
        {fx && <Effects />}
        {reduced && <InvalidateOnProgress />}
      </Canvas>
    </QualityContext.Provider>
  );
}
