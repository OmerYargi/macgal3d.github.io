"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Group, MeshPhysicalMaterial, MeshStandardMaterial, type Material, type Mesh } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { useQuality } from "../quality";
import { FINISH } from "./finish";
import { ModelBoundary, tuneMaterial } from "./ModelMachine";
import { BrandMark } from "./ModelMark";
import { MARK_MODEL } from "./stage-layout";

const MODEL = world.models.spiral;
const PRODUCTS = world.models.products;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/* --- Ölçüler (model birimi; M'nin ortası 0,0,0, ön +Z, yayın ekseni X). build_my.py ile aynıdır. --- */
/** Hatve (bir sarımın boyu), sarım yarıçapı, rafın üst yüzü, rafın ürünün düştüğü ucu, bacakların düzlüğü */
const COIL = { pitch: 0.6404, radius: 0.3025, floor: -0.3695, edge: 0.8314, straight: 0.72 } as const;
/**
 * Raftaki ürünler (urunler.opt.glb), önden arkaya. Rafta aynı anda iki ürün durur: M'nin iki kemerinin altında.
 * Mavi ağırlıklı olanlar seçilmedi: M'nin renginde kaybolurlar.
 */
const QUEUE = ["sise_1", "cips_3", "bardak_2", "findik_3"] as const;
const PRODUCT_SCALE = 2.5;

/** Satış döngüsü (sn): yay bir tur döner → öndeki ürün raftan düşer → M olarak bekler */
const T = { cycle: 5.2, turn: 1.9, fall: 0.95 } as const;
/** Düşüş: ileri hız, yerçekimi, devrilme ve küçülerek kaybolmanın başladığı / bittiği an (0–1) */
const FALL = { forward: 0.34, gravity: 2.6, spin: 1.9, fade: [0.45, 1], fadeNarrow: [0.14, 0.5] } as const;
/** Bundan dar ekranda başlık rafın hemen altındadır: ürün metne varmadan kaybolur (CSS pikseli) */
const NARROW = 1440;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (v: number) => v * v * (3 - 2 * v);

/** Yay `turn` (0–1) kadar dönünce telin rafa değdiği nokta ne kadar ilerler: ürün iki tel arasında onunla taşınır */
function advance(turn: number) {
  const half = Math.floor(turn * 2);
  const r = (turn * 2 - half) * Math.PI;
  const k = COIL.straight;
  return (half + ((1 - k) * r) / Math.PI + (k * (1 - Math.cos(r))) / 2) * (COIL.pitch / 2);
}

/** Öndeki ürünün raf ucunu geçtiği an (sn): dönüş bitmeden düşmeye başlar, havada asılı kalmaz */
const DROP = (() => {
  let t = 0;
  while (t < T.turn && COIL.pitch / 2 + advance(easeInOut(t / T.turn)) < COIL.edge) t += 0.01;
  return t;
})();

type MarkProps = { width?: number; getGlow?: () => number; reduced?: boolean } & ThreeElements["group"];
type Clock = { step: number; turn: number; since: number };

/**
 * Telin malzemesi. Renk köşelerdedir (logonun soldan sağa geçişi); uv.x telin motordan uca doğru kesridir (0–1).
 * - Arkada kalan bacaklar koyulaşır: logodaki gibi çıkan çizgiler önde, inenler arkada okunur (dönerken de doğru kalır).
 * - Satış başlarken motordan uca bir ışık akar (`uPulse`): komut veriden gelir.
 */
function wireMaterial(u: { uTurn: { value: number }; uPulse: { value: number } }) {
  const mat = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.4,
    roughness: 0.26,
    clearcoatRoughness: 0.08,
    emissive: "#FFFFFF",
    envMapIntensity: 1.1,
  });
  mat.color.setScalar(0.8);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vAlong;\nvarying float vFront;\nuniform float uTurn;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvAlong = uv.x;\nvFront = (position.y * sin(uTurn) + position.z * cos(uTurn)) / ${COIL.radius};`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vAlong;\nvarying float vFront;\nuniform float uPulse;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
float pulseAt = (vAlong - uPulse) / 0.09;
totalEmissiveRadiance *= vColor.rgb * (1.0 + 1.5 * exp(-pulseAt * pulseAt));`,
      )
      .replace("#include <opaque_fragment>", "outgoingLight *= mix(0.5, 1.0, smoothstep(-0.9, 0.35, vFront));\n#include <opaque_fragment>");
  };
  return mat;
}

/** Kemerlerin altında bekleyen ürünler; stok durağının ürün dosyası kullanılır (ek indirme yok) */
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

function Products({ clock }: { clock: Clock }) {
  const items = useProducts();
  const narrow = useThree((s) => s.size.width < NARROW);
  useFrame(() => {
    const [fadeFrom, fadeTo] = narrow ? FALL.fadeNarrow : FALL.fade;
    const n = items.length;
    items.forEach((item, i) => {
      // Sıradaki yeri: 0 = en önde; -1 = az önce satılan
      let k = (((i - clock.step) % n) + n) % n;
      if (k === n - 1) k = -1;
      const x = COIL.pitch * (0.5 - k) + (k < 0 ? 0 : advance(clock.turn));
      const leaving = k < 0 || (k === 0 && clock.turn > 0 && clock.since >= DROP);
      if (leaving) {
        const s = Math.max(0, clock.since - DROP);
        const t = s / T.fall;
        // Yeni tur başlayınca süre sıfırlanır: önceki turda satılan ürün raf ucunda yeniden belirmesin
        item.visible = t < fadeTo && (k === 0 || clock.since >= T.turn);
        if (!item.visible) return;
        item.position.set(COIL.edge + FALL.forward * s, COIL.floor - FALL.gravity * s * s, 0);
        item.rotation.z = -FALL.spin * s;
        item.scale.setScalar(PRODUCT_SCALE * Math.max(1e-3, 1 - easeInOut(clamp01((t - fadeFrom) / (fadeTo - fadeFrom)))));
        return;
      }
      // Yeni ürün, M'nin ilk sarımına girerken belirir
      const grown = k < 2 ? 1 : k === 2 ? easeInOut(clamp01((clock.turn - 0.5) / 0.42)) : 0;
      item.visible = grown > 0;
      item.position.set(x, COIL.floor, 0);
      item.rotation.z = 0;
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
    const uniforms = { uTurn: { value: 0 }, uPulse: { value: -1 } };
    const wire = wireMaterial(uniforms);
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
    const clock: Clock = { step: 0, turn: 0, since: T.cycle };
    return { root, uniforms, wire, light, spinner: root.getObjectByName("Donen"), clock };
  }, [scene]);

  useEffect(() => {
    // Cila katmanı ikinci bir yansıma hesabıdır: zayıf cihazda kapatılır
    kit.wire.clearcoat = tier === "high" ? 1 : 0;
    kit.wire.needsUpdate = true;
  }, [kit, tier]);

  useFrame((s) => {
    const glow = getGlow ? getGlow() : 1;
    kit.wire.emissiveIntensity = 0.1 + 0.24 * glow;
    if (kit.light) kit.light.emissiveIntensity = 0.3 + 1.1 * glow;
    if (reduced) return;
    const time = s.clock.elapsedTime;
    const step = Math.floor(time / T.cycle);
    const t = time - step * T.cycle;
    // Tur bitince bir sonraki adıma geçilir: yay başladığı duruşa (M'ye) döner, ürünler birer sıra öndedir
    const turned = t >= T.turn;
    const turn = turned ? 0 : easeInOut(t / T.turn);
    kit.clock.step = turned ? step + 1 : step;
    kit.clock.turn = turn;
    kit.clock.since = t;
    kit.uniforms.uTurn.value = Math.PI * 2 * turn;
    kit.uniforms.uPulse.value = -0.3 + (1.6 * t) / T.turn;
    if (kit.spinner) kit.spinner.rotation.x = Math.PI * 2 * turn;
  });

  return (
    <group {...props}>
      <group scale={width / MARK_MODEL.width}>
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
 * Son duraktaki "M": otomat rafında, YANDAN görülen gerçek bir yay (public/models/mobvend-m-yay.opt.glb, K34).
 * Bir helisin iki sarımı yandan dört çizgi verir — çık, in, çık, in: M. Logoda da çıkan çizgiler önde, inenler arkadadır.
 * Yayın devamı çelik teldir ve soldaki motora girer. Motor bir tur atınca M dağılıp yeniden kurulur, sağdaki ürün düşer.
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
