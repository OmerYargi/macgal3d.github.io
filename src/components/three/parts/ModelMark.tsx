"use client";

import { useEffect, useMemo } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import type { Material, Mesh, MeshPhysicalMaterial } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { useQuality } from "../quality";
import { MMark3D } from "./MMark3D";
import { ModelBoundary } from "./ModelMachine";

const MODEL = world.models.mark;
/** Modelin kendi genişliği (Blender'da 1 birim = 100 logo birimi → 1,403) */
const MODEL_WIDTH = 1.40281;

/** Blender'daki malzeme adları: cilalı gövde · yan yüzdeki ışık kanalı */
const LACQUER = "M_Cila";
const LIGHT = "M_Isik";
/** Sahne ışığı ve filmik eğri açık yüzeyi soldurur; taban renk kısılınca ekrandaki ton logoya oturur */
const ALBEDO = 0.4;

// Son durakta spiral M varken (ModelSpiralMark, K33) bu dosya yalnızca yedektir: önceden indirilmez
if (MODEL && !world.models.spiral) useGLTF.preload(asset(MODEL), false, true);

type MarkProps = { width?: number; getGlow?: () => number } & ThreeElements["group"];

function Model({ width = 2.8, getGlow, ...props }: MarkProps) {
  const { scene } = useGLTF(asset(MODEL), false, true);
  const { tier } = useQuality();

  const { model, lacquer, light } = useMemo(() => {
    // Önbellekteki sahne değiştirilmez: malzemeler kopyalanıp kopyada ayarlanır
    const root = scene.clone(true);
    const copies = new Map<string, MeshPhysicalMaterial>();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as Material;
      let mat = copies.get(src.name);
      if (!mat) {
        mat = src.clone() as MeshPhysicalMaterial;
        copies.set(src.name, mat);
      }
      mesh.material = mat;
    });
    const body = copies.get(LACQUER);
    if (body) {
      // Karanlık sahnede gölgedeki yüzler de logo renginde kalsın: dokunun kendisi hafifçe ışır
      body.color.setScalar(ALBEDO);
      body.emissive.set("#FFFFFF");
      body.emissiveMap = body.map;
      body.envMapIntensity = 0.75;
    }
    return { model: root, lacquer: body, light: copies.get(LIGHT) };
  }, [scene]);

  useEffect(() => {
    // Cila katmanı ikinci bir yansıma hesabıdır: zayıf cihazda kapatılır
    if (!lacquer) return;
    lacquer.clearcoat = tier === "high" ? 1 : 0;
    lacquer.roughness = tier === "high" ? 0.36 : 0.26;
    lacquer.needsUpdate = true;
  }, [lacquer, tier]);

  useFrame(() => {
    const k = getGlow ? getGlow() : 1;
    if (lacquer) lacquer.emissiveIntensity = 0.14 + 0.3 * k;
    if (light) light.emissiveIntensity = 0.25 + 1.35 * k;
  });

  return (
    <group {...props}>
      <primitive object={model} scale={width / MODEL_WIDTH} />
    </group>
  );
}

/**
 * Dört kapsüllü MOBVEND "M"si: Blender modeli (public/models/mobvend-m.opt.glb). Son durakta spiral M'nin (ModelSpiralMark) yedeğidir.
 * Önden siluet ve renk geçişleri logoyla birebirdir (lib/brand-mark.ts); dört bacak iki katmanda üst üste biner,
 * katmanların birbirine düşürdüğü gölge dokuya pişirilmiştir (sahnede gölge haritası yoktur).
 * `world.models.mark` boşsa ya da dosya yüklenemezse kodla çizilen kapsüllü M (MMark3D) gösterilir.
 *
 * - `width`: dünya birimindeki genişlik · `getGlow` 0–1: renk doygunluğu ve yandaki ışık kanalının gücü
 */
export function BrandMark(props: MarkProps) {
  const procedural = <MMark3D {...props} />;
  if (!MODEL) return procedural;
  return (
    <ModelBoundary fallback={procedural}>
      <Model {...props} />
    </ModelBoundary>
  );
}
