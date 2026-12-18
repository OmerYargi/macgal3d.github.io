"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { DoubleSide, Group, MeshPhysicalMaterial, MeshStandardMaterial, type Material, type Mesh, type Object3D } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { useQuality } from "../quality";
import { FINISH } from "./finish";
import { ModelBoundary, tuneMaterial } from "./ModelMachine";
import { BrandMark } from "./ModelMark";

const MODEL = world.models.spiral;
const PRODUCTS = world.models.products;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/* --- Ölçüler (model birimi; M'nin ortası 0,0,0, ön +Z). build_ms.py ile aynıdır. --- */
/** M'nin genişliği */
const MODEL_WIDTH = 1.40281;
/** Sarım sayısı, iki sarımın arası, yayın ön ucu, rafın üst yüzü */
const COIL = { turns: 7, pitch: 0.136, front: 0.476, floor: -0.3655 } as const;
/** M'nin üç ayağı: yeri ve telin o ayağa vardığı an (sarımın kesri). Ürün her ayakta iki telin tam arasında durur */
const FEET = [
  { x: 0, at: 0.194 },
  { x: -0.558, at: 0 },
  { x: 0.558, at: 0.3915 },
] as const;
/** Raftaki ürünler (urunler.opt.glb), önden arkaya; i. ürün FEET[i % 3] ayağındadır. Marka mavisini bozmayan tonlar seçildi */
const QUEUE = ["kutu_1", "cips_3", "sise_1", "kutu_4", "findik_3", "sise_4", "bardak_2", "kutu_k1", "sise_1"] as const;
const PRODUCT_SCALE = 1.85;

/** Satış döngüsü (sn): yay bir tur ilerler → öndeki ürün düşer → bekleme */
const T = { cycle: 4.4, turn: 1.7, fall: 0.95 } as const;
/** Düşüş: öne açılma, yerçekimi, küçülerek kaybolmanın başladığı ve bittiği an (0–1) */
const FALL = { forward: 0.13, gravity: 2.6, fade: [0.45, 1], fadeNarrow: [0.14, 0.5] } as const;
/** Bundan dar ekranda başlık rafın hemen altındadır: ürün metne varmadan kaybolur (CSS pikseli) */
const NARROW = 1440;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (v: number) => v * v * (3 - 2 * v);

type MarkProps = { width?: number; getGlow?: () => number; reduced?: boolean } & ThreeElements["group"];

/**
 * Telin malzemesi. Renk köşelerdedir (logonun soldan sağa geçişi); uv.x telin önden kaçıncı sarım olduğudur.
 * Yay ilerlerken tel M'nin çevresinde kayar: ön ucu `uShift` kadar kısalır, arkadan aynı boyda tel gelir.
 * Ön sarım tam parlaklıktadır, arkaya doğru koyulaşır — harf, sarımların arasında kaybolmaz.
 */
function wireMaterial(shift: { value: number }) {
  const mat = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.28,
    clearcoatRoughness: 0.08,
    emissive: "#FFFFFF",
    envMapIntensity: 1.1,
    side: DoubleSide,
  });
  mat.color.setScalar(0.8);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uShift = shift;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vTurn;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvTurn = uv.x * ${(COIL.turns + 1).toFixed(1)};`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vTurn;\nuniform float uShift;")
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>\nfloat turnAt = vTurn - uShift;\nif (turnAt < 0.0 || turnAt > ${COIL.turns.toFixed(1)}) discard;`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;")
      // Kesilen ucun içinden görünen arka yüz düz renktir: boru değil, dolu tel gibi görünür
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight *= mix(1.0, 0.13, smoothstep(0.6, ${COIL.turns.toFixed(1)}, turnAt));\nif (!gl_FrontFacing) outgoingLight = vColor.rgb * 0.8;\n#include <opaque_fragment>`,
      );
  };
  return mat;
}

/** Üç ayakta bekleyen ürünler; stok durağının ürün dosyası kullanılır (ek indirme yok) */
function useProducts() {
  const { scene } = useGLTF(asset(PRODUCTS), false, true);
  return useMemo(() => {
    const copies = new Map<Material, Material>();
    return QUEUE.map((name) => {
      const holder = new Group();
      const src = scene.getObjectByName(name);
      if (src) {
        const copy = src.clone(true);
        copy.position.set(0, 0, 0);
        copy.traverse((o) => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          const from = mesh.material as Material;
          if (!copies.has(from)) copies.set(from, tuneMaterial(from as MeshStandardMaterial));
          mesh.material = copies.get(from)!;
        });
        holder.add(copy);
      }
      return holder;
    });
  }, [scene]);
}

function Products({ clock }: { clock: { step: number; turn: number; fall: number } }) {
  const items = useProducts();
  const narrow = useThree((s) => s.size.width < NARROW);
  useFrame(() => {
    const [fadeFrom, fadeTo] = narrow ? FALL.fadeNarrow : FALL.fade;
    const n = items.length;
    items.forEach((item, i) => {
      // Sıradaki yeri: 0 = en önde; -1 = az önce satılan
      let k = (((i - clock.step) % n) + n) % n;
      if (k === n - 1) k = -1;
      const foot = FEET[i % FEET.length];
      const z = COIL.front - COIL.pitch * (k + 0.5 + foot.at - clock.turn);
      if (k < 0) {
        const t = clock.fall;
        item.visible = t < fadeTo;
        if (!item.visible) return;
        const s = t * T.fall;
        const out = Math.min(1, t / 0.3);
        item.position.set(foot.x, COIL.floor - FALL.gravity * s * s, z + FALL.forward * (1 - (1 - out) ** 2));
        item.rotation.x = 1.5 * s;
        item.scale.setScalar(PRODUCT_SCALE * Math.max(1e-3, 1 - easeInOut(clamp01((t - fadeFrom) / (fadeTo - fadeFrom)))));
        return;
      }
      // Yeni ürün, yay dönerken motorun önünde belirip son sıraya girer
      const grown = k < COIL.turns ? 1 : k === COIL.turns ? easeInOut(clamp01(clock.turn * 1.6 - 0.4)) : 0;
      item.visible = grown > 0;
      item.position.set(foot.x, COIL.floor, z);
      item.rotation.x = 0;
      item.scale.setScalar(PRODUCT_SCALE * Math.max(1e-3, grown));
    });
  });
  return items.map((item, i) => <primitive key={i} object={item} />);
}

function Model({ width = 2.8, getGlow, reduced = false, ...props }: MarkProps) {
  const { scene } = useGLTF(asset(MODEL), false, true);
  const { tier } = useQuality();

  const kit = useMemo(() => {
    const root = scene.clone(true);
    const shift = { value: 0 };
    const wire = wireMaterial(shift);
    const made = new Map<string, MeshStandardMaterial>();
    const finish = (name: string) => {
      let mat = made.get(name);
      if (!mat) {
        const f = FINISH[name] ?? FINISH.Panel;
        mat = new MeshStandardMaterial({
          color: f.color,
          metalness: f.metal,
          roughness: f.rough,
          envMapIntensity: f.env,
          emissive: f.color.clone().multiplyScalar(f.glow),
          vertexColors: true,
        });
        made.set(name, mat);
      }
      return mat;
    };
    let light: MeshStandardMaterial | undefined;
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.material as Material).name;
      if (name === "Tel") mesh.material = wire;
      else if (name === "Isik") mesh.material = light ??= (mesh.material as MeshStandardMaterial).clone();
      else mesh.material = finish(name);
    });
    const coil = root.getObjectByName("Yay");
    const hubs = [1, 2, 3].map((i) => root.getObjectByName(`Gobek_${i}`)).filter((o): o is Object3D => Boolean(o));
    return { root, shift, wire, light, coil, hubs, clock: { step: 0, turn: 0, fall: 1 } };
  }, [scene]);

  useEffect(() => {
    // Cila katmanı ikinci bir yansıma hesabıdır: zayıf cihazda kapatılır
    kit.wire.clearcoat = tier === "high" ? 1 : 0;
    kit.wire.needsUpdate = true;
  }, [kit, tier]);

  useFrame((s) => {
    const glow = getGlow ? getGlow() : 1;
    kit.wire.emissiveIntensity = 0.12 + 0.3 * glow;
    if (kit.light) kit.light.emissiveIntensity = 0.3 + 1.1 * glow;
    if (reduced) return;
    const time = s.clock.elapsedTime;
    const step = Math.floor(time / T.cycle);
    const t = time - step * T.cycle;
    // Tur bitince bir sonraki adıma geçilir: yay başa döner, ürünler birer sıra öndedir (görüntü aynı kalır)
    const turned = t >= T.turn;
    const turn = turned ? 0 : easeInOut(t / T.turn);
    kit.clock.step = turned ? step + 1 : step;
    kit.clock.turn = turn;
    kit.clock.fall = turned ? clamp01((t - T.turn) / T.fall) : 1;
    kit.shift.value = turn;
    if (kit.coil) kit.coil.position.z = COIL.pitch * turn;
    for (const hub of kit.hubs) hub.rotation.z = -Math.PI * 2 * turn;
  });

  return (
    <group {...props}>
      <group scale={width / MODEL_WIDTH}>
        <primitive object={kit.root} />
        {PRODUCTS ? (
          <ModelBoundary fallback={null}>
            <Products clock={kit.clock} />
          </ModelBoundary>
        ) : null}
      </group>
    </group>
  );
}

/**
 * Son duraktaki "M" spirali: Blender modeli (public/models/mobvend-m-spiral.opt.glb).
 * Tek parça otomat yayı; sarımlarının kesiti logonun dış hattıdır (lib/brand-mark.ts ile aynı veri), yani önden bakınca
 * logonun silueti, yandan bakınca raftaki otomat spirali görünür. Yay döngü halinde bir tur ilerler ve bir ürün verir.
 * `world.models.spiral` boşsa ya da dosya yüklenemezse dört kapsüllü M (ModelMark) gösterilir.
 *
 * - `width`: M'nin dünya birimindeki genişliği · `getGlow` 0–1: telin ve raydaki ışığın gücü · `reduced`: yay durur
 */
export function SpiralMark({ reduced, ...props }: MarkProps) {
  const fallback = <BrandMark {...props} />;
  if (!MODEL) return fallback;
  return (
    <ModelBoundary fallback={fallback}>
      <Model reduced={reduced} {...props} />
    </ModelBoundary>
  );
}
