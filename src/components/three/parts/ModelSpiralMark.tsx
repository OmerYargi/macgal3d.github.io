"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AnimationMixer, MeshPhysicalMaterial, type Group, type Mesh } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { useQuality } from "../quality";
import { ModelBoundary } from "./ModelMachine";
import { BrandMark } from "./ModelMark";
import { createMarkWord } from "./mark-word";

const MODEL = world.models.spiral;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/** M'nin modeldeki genişliği (MOBVEND-Spiral-V5.blend, "MOBVEND M" şekli; ortası 0,0,0, ön +Z) */
const MODEL_WIDTH = 5.12;
const MODEL_HEIGHT = 2.64;
/** Dosyadaki animasyonun ilk anı (kare 1, 24 kare/sn). Sonu klibin sonudur (kare 64): M */
const CLIP_START = 1 / 24;

/** Gösteri döngüsü (sn): spiral durur → M'ye açılır (dosyadaki hız) → M durur → yeniden spiral olur */
const T = { spiral: 0.9, join: 2.625, mark: 6, open: 2.4 } as const;
/** MOBVEND yazısı (sn): M oluşunca belirir, M açılmadan önce kaybolur */
const WORD = { in: 0.7, out: 0.4 } as const;
const CYCLE = T.spiral + T.join + T.mark + T.open;

const ease = (v: number) => v * v * (3 - 2 * v);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Döngünün `time` anında klibin neresinde: 0 = spiral, 1 = M */
function progressAt(time: number) {
  const t = time % CYCLE;
  if (t < T.spiral) return 0;
  if (t < T.spiral + T.join) return (t - T.spiral) / T.join;
  if (t < CYCLE - T.open) return 1;
  return (CYCLE - t) / T.open;
}

/** Döngünün `time` anında yazının görünürlüğü (0–1) */
function wordAt(time: number) {
  const t = (time % CYCLE) - T.spiral - T.join;
  return ease(clamp01(Math.min(t / WORD.in, (T.mark - t) / WORD.out)));
}

type MarkProps = { width?: number; drop?: number; getGlow?: () => number; reduced?: boolean } & ThreeElements["group"];

/** Borunun malzemesi: renk köşelerden (logonun dört çizgisi), yüzey dosyadaki değerler. Gölgede kalan yüz de logo renginde kalsın diye hafifçe ışır */
function tubeMaterial() {
  const mat = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.2,
    roughness: 0.32,
    clearcoatRoughness: 0.08,
    emissive: "#FFFFFF",
    envMapIntensity: 0.6,
  });
  mat.color.setScalar(0.8);
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;",
    );
  };
  return mat;
}

function Model({ width = 2.8, drop = 0, getGlow, reduced = false, ...props }: MarkProps) {
  const { scene, animations } = useGLTF(asset(MODEL), false, true);
  const { tier } = useQuality();
  const clock = useRef(0);
  const base = useRef<Group>(null);
  const holder = useRef<Group>(null);
  const word = useMemo(() => createMarkWord(), []);

  const kit = useMemo(() => {
    const root = scene.clone(true);
    const material = tubeMaterial();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.material = material;
      // Biçim şekil anahtarlarıyla değişir: sınır kutusu her karede hesaplanmaz
      mesh.frustumCulled = false;
    });
    // Klip kendi hızıyla oynatılmaz: anı her karede döngüden verilir (ileri ve geri)
    const mixer = new AnimationMixer(root);
    const action = mixer.clipAction(animations[0]);
    action.play();
    return { root, material, mixer, action, end: animations[0].duration };
  }, [scene, animations]);

  useEffect(
    () => () => {
      kit.mixer.stopAllAction();
      kit.material.dispose();
    },
    [kit],
  );

  useEffect(() => {
    // Cila katmanı ikinci bir yansıma hesabıdır: zayıf cihazda kapatılır
    kit.material.clearcoat = tier === "high" ? 1 : 0;
    kit.material.needsUpdate = true;
  }, [kit, tier]);

  useEffect(() => () => word.hide(), [word]);

  useFrame(({ camera, size }, delta) => {
    const glow = getGlow ? getGlow() : 1;
    kit.material.emissiveIntensity = 0.1 + 0.24 * glow;
    // Döngü, ziyaretçi durağa varınca baştan başlar: ilk görülen her zaman spiraldir
    clock.current = glow < 0.5 ? 0 : clock.current + Math.min(delta, 0.1);
    const progress = reduced ? 1 : progressAt(clock.current);
    kit.action.time = CLIP_START + (kit.end - CLIP_START) * progress;
    kit.mixer.update(0);
    if (!base.current || !holder.current) return;
    const shown = glow < 0.5 ? 0 : reduced ? 1 : wordAt(clock.current);
    const lift = word.place(base.current, camera, size, [width, (width * MODEL_HEIGHT) / MODEL_WIDTH], shown);
    holder.current.position.y = lift - drop * (1 - ease(progress));
  });

  return (
    <group ref={base} {...props}>
      <group ref={holder} scale={width / MODEL_WIDTH}>
        <primitive object={kit.root} />
      </group>
    </group>
  );
}

/**
 * Son duraktaki "M" (K39): tek parça boru, otomat spirali olarak başlar, kalınlaşıp dönerek logonun M'si olur.
 * Biçim, renk ve hareket site sahibinin MOBVEND-Spiral-V5.blend dosyasındandır (public/models/mobvend-m-v5.opt.glb).
 * M oluşunca altında MOBVEND yazısı belirir (K40, parts/mark-word.ts).
 * `world.models.spiral` boşsa ya da dosya yüklenemezse dört kapsüllü M (ModelMark) gösterilir.
 *
 * - `width`: M'nin dünya birimindeki genişliği · `drop`: spiralken ne kadar aşağıda durur · `getGlow` 0–1: borunun ışığı · `reduced`: hareket etmez, M olarak durur
 */
export function SpiralMark({ reduced, drop, ...props }: MarkProps) {
  const fallback = <BrandMark {...props} />;
  if (!MODEL) return fallback;
  return (
    <ModelBoundary fallback={fallback}>
      <Model reduced={reduced} drop={drop} {...props} />
    </ModelBoundary>
  );
}
