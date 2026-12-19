"use client";

import { useEffect, useMemo } from "react";
import { RoundedBox, useGLTF } from "@react-three/drei";
import { MeshStandardMaterial, type Material, type Mesh } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { ModelBoundary } from "./ModelBoundary";

const MODEL = world.models.card;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/** Karanlık sahneye uyarlama: [yansıma gücü, kendi renginden ışıma] */
const TUNE: Record<string, readonly [env: number, glow: number]> = {
  Kart_On: [1.1, 0.3],
  Kart_Arka: [1.2, 0.2],
  Kart_Kenar: [1, 0.3],
  Kart_Cip: [2, 0.22],
  Kart_Cip_Oluk: [1.2, 0.1],
  Kart_Kabartma: [1.6, 0.12],
};

function Model() {
  const { scene } = useGLTF(asset(MODEL), false, true);
  const kit = useMemo(() => {
    const root = scene.clone(true);
    const copies = new Map<Material, MeshStandardMaterial>();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as MeshStandardMaterial;
      let mat = copies.get(src);
      if (!mat) {
        mat = src.clone();
        const [env, glow] = TUNE[src.name] ?? [1, 0];
        mat.envMapIntensity = env;
        if (glow > 0) {
          mat.emissive.copy(mat.color).multiplyScalar(glow);
          mat.emissiveMap = mat.map;
        }
        copies.set(src, mat);
      }
      mesh.material = mat;
    });
    return { root, materials: [...copies.values()] };
  }, [scene]);
  useEffect(() => () => kit.materials.forEach((m) => m.dispose()), [kit]);
  return <primitive object={kit.root} />;
}

function PlainCard() {
  const material = useMemo(() => new MeshStandardMaterial({ color: PALETTE.primaryDark, metalness: 0.1, roughness: 0.3 }), []);
  return <RoundedBox args={[0.0856, 0.054, 0.0012]} radius={0.0005} smoothness={2} material={material} />;
}

/**
 * Temassız kredi kartı (K41), gerçek ölçüsünde: 85,6 × 54 mm. Ön yüzü +Z'ye bakar, başlangıcı kartın ortasıdır.
 * Üzerinde banka, kart kuruluşu, isim ya da numara yoktur (objects-3d/kredi-karti → public/models/kredi-karti.opt.glb).
 * `world.models.card` boşsa ya da dosya yüklenemezse düz bir kart gösterilir.
 */
export function CreditCard() {
  if (!MODEL) return <PlainCard />;
  return (
    <ModelBoundary fallback={<PlainCard />}>
      <Model />
    </ModelBoundary>
  );
}
