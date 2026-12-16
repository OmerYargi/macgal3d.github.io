"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Color, MeshStandardMaterial, Quaternion, Vector3, type Material, type Mesh, type Object3D } from "three";
import { asset } from "@/lib/base-path";
import { theme, world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { PaymentTerminal } from "./PaymentTerminal";
import { flatMaterial } from "./shared";

const MODEL = world.models.applications;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

type Finish = { color: Color; metal: number; rough: number; env: number; glow?: number; opacity?: number };

/**
 * Blender'daki malzeme adı → sahnedeki yüzey. Dosyadaki doku yalnızca gri gölgedir (pişirilmiş ortam gölgesi);
 * renkler buradan, yani site.config.ts → theme.scene'den gelir. Cihazlar "kil" ailesinin tonlarındadır;
 * tek doygun renk vurgu mavisidir (terminaller ve ışıklı hatlar).
 * `glow`: yüzeyin kendi renginden hafif ışıması (vitrin içi gibi aydınlık hacimler gölgede kaybolmasın).
 */
const FINISH: Record<string, Finish> = {
  Govde: { color: PALETTE.clay, metal: 0.15, rough: 0.5, env: 1.1 },
  Govde_Koyu: { color: PALETTE.graphiteInset, metal: 0.3, rough: 0.42, env: 1.1 },
  Siyah: { color: PALETTE.ink, metal: 0.2, rough: 0.34, env: 1.2 },
  Celik: { color: PALETTE.steel, metal: 0.75, rough: 0.34, env: 1.8 },
  Krom: { color: PALETTE.chrome, metal: 0.95, rough: 0.22, env: 1.8 },
  Ic: { color: new Color(theme.scene.interior[1]), metal: 0, rough: 0.7, env: 0.8, glow: 0.42 },
  Arac: { color: PALETTE.line, metal: 0.45, rough: 0.28, env: 1.4 },
  Firca: { color: PALETTE.steel, metal: 0, rough: 0.9, env: 0.8, glow: 0.05 },
  Urun_1: { color: PALETTE.chrome, metal: 0, rough: 0.5, env: 0.9, glow: 0.12 },
  Urun_2: { color: PALETTE.steel, metal: 0, rough: 0.5, env: 0.9, glow: 0.08 },
  Urun_3: { color: PALETTE.graphite, metal: 0, rough: 0.5, env: 0.9, glow: 0.04 },
  Cam: { color: PALETTE.line, metal: 0, rough: 0.06, env: 1.2, opacity: 0.12 },
  Su: { color: PALETTE.primary, metal: 0, rough: 0.1, env: 1, glow: 0.3, opacity: 0.55 },
  Tabla: { color: PALETTE.graphite, metal: 0.4, rough: 0.4, env: 1.1 },
};

const BRUSHES = ["Firca_Sol", "Firca_Sag", "Firca_Ust"] as const;
/** Fırçaların dönüş hızı (radyan/sn); soldaki ve sağdaki zıt yönde döner */
const SPIN = [2.6, -2.6, 3.2] as const;

/**
 * "Uygulama alanları" durağının modeli (Blender → public/models/uygulama-alanlari.opt.glb): döner tabla üzerinde
 * otomat, araç yıkama, şarj istasyonu, kahve makinesi, su dolum ve bahşiş noktası. Sıra site.config.ts'deki
 * listeyle aynıdır; hiçbirinde marka ya da yazı yoktur.
 * MOBVEND terminalleri modelde değildir: dosyadaki `Terminal_1…6` yuvalarına sitenin kendi terminali takılır.
 */
export function ModelApplications({ reduced = false }: { reduced?: boolean }) {
  const { scene } = useGLTF(asset(MODEL), false, true);

  const { model, brushes, slots } = useMemo(() => {
    const root = scene.clone(true);
    const made = new Map<string, Material>([
      ["Isik", flatMaterial(PALETTE.key, 1, 1.15)],
      ["Isik_Mavi", flatMaterial(PALETTE.primary, 1, 2.2)],
    ]);
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as MeshStandardMaterial;
      let mat = made.get(src.name);
      if (!mat) {
        const f = FINISH[src.name];
        const m = src.clone();
        if (f) {
          m.color.copy(f.color);
          m.metalness = f.metal;
          m.roughness = f.rough;
          m.envMapIntensity = f.env;
          m.emissive.copy(f.color).multiplyScalar(f.glow ?? 0);
          m.emissiveMap = f.glow ? m.map : null;
          m.emissiveIntensity = 1;
          if (f.opacity !== undefined) {
            m.transparent = true;
            m.opacity = f.opacity;
            m.depthWrite = false;
            m.forceSinglePass = true;
          }
        }
        if (m.map) m.map.anisotropy = 4;
        mat = m;
        made.set(src.name, mat);
      }
      mesh.material = mat;
      if (src.name === "Su") mesh.renderOrder = 1;
      if (src.name === "Cam") mesh.renderOrder = 2;
    });

    root.updateMatrixWorld(true);
    const places: { position: Vector3; quaternion: Quaternion; scale: Vector3 }[] = [];
    root.traverse((o) => {
      if (!o.name.startsWith("Terminal_")) return;
      const p = { position: new Vector3(), quaternion: new Quaternion(), scale: new Vector3() };
      o.matrixWorld.decompose(p.position, p.quaternion, p.scale);
      places.push(p);
    });
    return { model: root, brushes: BRUSHES.map((n) => root.getObjectByName(n) as Object3D | undefined), slots: places };
  }, [scene]);

  useFrame((_, delta) => {
    if (!reduced) brushes.forEach((b, i) => b?.rotateY(SPIN[i] * delta));
  });

  return (
    <>
      <primitive object={model} />
      {slots.map((s, i) => (
        <PaymentTerminal key={i} position={s.position} quaternion={s.quaternion} scale={s.scale} />
      ))}
    </>
  );
}
