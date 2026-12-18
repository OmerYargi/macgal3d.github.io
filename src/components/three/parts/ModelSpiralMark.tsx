"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { MeshPhysicalMaterial, MeshStandardMaterial, type Group, type Material, type Mesh } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { useQuality } from "../quality";
import { FINISH } from "./finish";
import { ModelBoundary } from "./ModelMachine";
import { BrandMark } from "./ModelMark";
import { WIRE_VERTEX, wireGeometry } from "./spiral-wire";

const MODEL = world.models.spiral;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/** M'nin modeldeki genişliği (build_my.py ile aynı; M'nin ortası 0,0,0, ön +Z) */
const MODEL_WIDTH = 1.40281;

/** Gösteri döngüsü (sn): rafta dört spiral → gerilip birleşirler → M durur → yeniden açılırlar */
const T = { shelf: 4.6, join: 2.8, mark: 5.5, open: 2.4 } as const;
const CYCLE = T.shelf + T.join + T.mark + T.open;
const CENTERED = { x: 0, y: 0, scale: 1 } as const;
/** Rafa bakış (radyan): yandan ve yukarıdan. Dört sıra birbirini örtmez. `drift`: orada dururken küçük salınım */
const VIEW = { yaw: 1.12, tilt: 0.46, drift: 0.03 } as const;
/** Raftaki spirallerin kendi ekseninde dönüş hızı (radyan/sn) */
const SPIN = 1.5;

const ease = (v: number) => v * v * (3 - 2 * v);

/** Döngünün `time` anında: 0 = rafta dört spiral, 1 = M */
function morphAt(time: number) {
  const t = time % CYCLE;
  if (t < T.shelf) return 0;
  if (t < T.shelf + T.join) return (t - T.shelf) / T.join;
  if (t < CYCLE - T.open) return 1;
  return (CYCLE - t) / T.open;
}

type MarkProps = { width?: number; aside?: { x: number; y: number; scale: number }; getGlow?: () => number; reduced?: boolean } & ThreeElements["group"];
type Uniforms = Record<"uYaw" | "uPhase" | "uMorph" | "uShine", { value: number }>;

/**
 * Tellerin malzemesi: rafta dördü de aynı saten çelik, birleşince logonun mavisi ve parlak cila.
 * Çelik bilerek aynasızdır: karanlık sahneyi yansıtan tel siyah görünür ve tek spiral iki ayrı spiral gibi okunurdu.
 * `uShine`: çeliğin tavan parlaklığı (parlama açıkken düşüktür). Uzakta kalan bacak yalnızca M'de koyulaşır.
 */
function wireMaterial(u: Uniforms) {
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
    Object.assign(shader.uniforms, u, { uSteel: { value: PALETTE.chrome } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying float vNear;\nuniform float uYaw;${WIRE_VERTEX.pars}`)
      .replace("#include <beginnormal_vertex>", WIRE_VERTEX.normal)
      .replace("#include <begin_vertex>", `${WIRE_VERTEX.position}\nvNear = transformed.z * cos(uYaw) - transformed.x * sin(uYaw);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vNear;\nuniform float uMorph;\nuniform float uShine;\nuniform vec3 uSteel;")
      .replace(
        "#include <color_fragment>",
        `float steel = 1.0 - smoothstep(0.15, 0.75, uMorph);
vec3 wireColor = mix(vColor.rgb, uSteel, steel);
diffuseColor.rgb *= wireColor;`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, steel);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.5, steel);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= wireColor;")
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(outgoingLight, uShine * outgoingLight / (1.0 + outgoingLight), steel);
outgoingLight *= mix(1.0, mix(0.5, 1.0, smoothstep(-0.35, 0.1, vNear)), uMorph);
#include <opaque_fragment>`,
      );
  };
  return mat;
}

/** Tepsinin yüzeyi. Köşe renginde iki pişirilmiş gölge vardır: kırmızı = M, yeşil = rafta dört spiral */
function trayMaterial(name: string, u: Uniforms) {
  const f = FINISH[name] ?? FINISH.Panel_Koyu;
  const mat = new MeshStandardMaterial({
    color: f.color,
    metalness: f.metal,
    roughness: f.rough,
    envMapIntensity: f.env,
    emissive: f.color.clone().multiplyScalar(f.glow),
    vertexColors: true,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMorph = u.uMorph;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uMorph;")
      .replace("#include <color_fragment>", "diffuseColor.rgb *= mix(vColor.g, vColor.r, uMorph);")
      // raf yana dönünce ana ışıktan çıkar: içi okunur kalsın
      .replace("#include <opaque_fragment>", "outgoingLight *= 1.6 - 0.6 * uMorph;\n#include <opaque_fragment>");
  };
  return mat;
}

function Model({ width = 2.8, aside = CENTERED, getGlow, reduced = false, ...props }: MarkProps) {
  const { scene } = useGLTF(asset(MODEL), false, true);
  const { tier } = useQuality();
  const spin = useRef<Group>(null);
  const clock = useRef(0);

  const kit = useMemo(() => {
    const root = scene.clone(true);
    const uniforms: Uniforms = { uYaw: { value: 0 }, uPhase: { value: 0 }, uMorph: { value: 0 }, uShine: { value: 1 } };
    const made = new Map<string, MeshStandardMaterial>();
    let light: MeshStandardMaterial | undefined;
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.material as Material).name;
      if (name === "Isik") {
        light ??= (mesh.material as MeshStandardMaterial).clone();
        light.vertexColors = false;
        mesh.material = light;
      } else {
        if (!made.has(name)) made.set(name, trayMaterial(name, uniforms));
        mesh.material = made.get(name)!;
      }
    });
    const dividers = root.getObjectByName("Bolme");
    const dividerScale = dividers?.scale.y ?? 1;
    return { root, uniforms, light, dividers, dividerScale, wire: wireMaterial(uniforms), coil: wireGeometry() };
  }, [scene]);

  useEffect(
    () => () => {
      kit.coil.dispose();
      kit.wire.dispose();
    },
    [kit],
  );

  useEffect(() => {
    // Cila katmanı ikinci bir yansıma hesabıdır: zayıf cihazda kapatılır
    kit.wire.clearcoat = tier === "high" ? 1 : 0;
    kit.wire.needsUpdate = true;
    kit.uniforms.uShine.value = tier === "high" ? 1.15 : 1.35;
  }, [kit, tier]);

  useFrame((s, delta) => {
    const glow = getGlow ? getGlow() : 1;
    kit.wire.emissiveIntensity = 0.1 + 0.24 * glow;
    if (kit.light) kit.light.emissiveIntensity = 0.3 + 1.1 * glow;
    if (!spin.current) return;
    // Döngü, ziyaretçi durağa varınca baştan başlar: ilk görülen her zaman raftaki dört spiraldir
    const step = Math.min(delta, 0.1);
    clock.current = glow < 0.5 ? 0 : clock.current + step;
    const morph = reduced ? 1 : morphAt(clock.current);
    const shelf = 1 - ease(morph);
    const yaw = shelf * (VIEW.yaw + Math.sin(s.clock.elapsedTime * 0.6) * VIEW.drift);
    spin.current.rotation.set(shelf * VIEW.tilt, yaw, 0);
    spin.current.position.set(shelf * aside.x, shelf * aside.y, 0);
    spin.current.scale.setScalar((width / MODEL_WIDTH) * (1 + shelf * (aside.scale - 1)));
    kit.uniforms.uYaw.value = yaw;
    kit.uniforms.uMorph.value = morph;
    kit.uniforms.uPhase.value = (kit.uniforms.uPhase.value + step * SPIN * shelf) % (Math.PI * 2);
    if (kit.dividers) {
      // Bölmeler spiraller kalkarken tepsinin yüzüne iner; M'nin ayakları açıkta kalır
      const up = 1 - ease(Math.min(morph * 2, 1));
      kit.dividers.visible = up > 0.01;
      kit.dividers.scale.y = kit.dividerScale * Math.max(up, 0.01);
    }
  });

  return (
    <group {...props}>
      <group ref={spin} scale={width / MODEL_WIDTH}>
        <primitive object={kit.root} />
        <mesh geometry={kit.coil} material={kit.wire} frustumCulled={false} />
      </group>
    </group>
  );
}

/**
 * Son duraktaki "M" (K38): otomat rafında yan yana dört aynı renk spiral, yandan görünür; gerilip birleşir, mavileşir ve
 * logonun dört çizgisi olurlar. Tepsi ve bölmeler Blender modelidir (public/models/mobvend-m-raf.opt.glb); teller aynı ölçülerle
 * parts/spiral-wire.ts'te kurulur.
 * `world.models.spiral` boşsa ya da dosya yüklenemezse dört kapsüllü M (ModelMark) gösterilir.
 *
 * - `width`: M'nin dünya birimindeki genişliği · `aside`: raf görünümündeki kayma ve ölçek · `getGlow` 0–1: telin ve tepsinin ışığı · `reduced`: dönmez, M olarak durur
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
