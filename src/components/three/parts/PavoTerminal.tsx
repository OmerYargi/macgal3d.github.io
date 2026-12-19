"use client";

import { useEffect, useMemo } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace, type Material, type Mesh, type MeshStandardMaterial } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { HEX } from "../palette";
import { ModelBoundary } from "./ModelBoundary";
import { PaymentTerminal } from "./PaymentTerminal";

const MODEL = world.models.terminal;

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/**
 * PAVO'nun ekranı, cihazın kendi eksenlerinde (metre; başlangıç arka montaj yüzü, ön +Z): merkezi ve ölçüsü.
 * Değerler modelin ölçüleridir (objects-3d/pavo/build_pavo.py: 5 inç, 62,3 × 110,7 mm).
 */
export const PAVO_SCREEN = { center: [0.0001, 0.0014, 0.039], size: [0.0633, 0.1125] } as const;

/** Karanlık sahneye uyarlama: [yansıma gücü, kendi renginden ışıma] (ModelMachine → TUNE ile aynı mantık) */
const TUNE: Record<string, readonly [env: number, glow: number]> = {
  PAVO_Govde: [1.7, 0.1],
  PAVO_Siyah: [1.8, 0.04],
  PAVO_Dudak: [1.6, 0.08],
  PAVO_Cam: [1, 0],
  PAVO_Lens: [1.4, 0],
  PAVO_Lens_Isik: [1.2, 0.2],
};
/** Ekranın parlaklığı: açık tonlar ışıma (bloom) eşiğini aşıp beyaza taşmasın */
const SCREEN_LEVEL = 0.82;

/** "Ödeme onaylandı" ekranı: onay yeşili ve tik işareti (metin yok). Kart ekranın alt yarısını örter; işaret üst yarıdadır. */
let okTex: CanvasTexture | null = null;
function getApprovedTexture() {
  if (okTex) return okTex;
  const w = 288;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = HEX.success;
  ctx.fillRect(0, 0, w, h);
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "rgba(0,0,0,0.18)");
  shade.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h * 0.27;
  ctx.fillStyle = HEX.surface;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = HEX.success;
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy + 3);
  ctx.lineTo(cx - 9, cy + 27);
  ctx.lineTo(cx + 34, cy - 23);
  ctx.stroke();
  okTex = new CanvasTexture(c);
  okTex.colorSpace = SRGBColorSpace;
  okTex.anisotropy = 4;
  return okTex;
}

type TerminalProps = { getFlash?: () => number } & ThreeElements["group"];

function Model({ getFlash }: { getFlash?: () => number }) {
  const { scene } = useGLTF(asset(MODEL), false, true);

  const kit = useMemo(() => {
    // Önbellekteki sahne değiştirilmez: malzemeler kopyalanıp kopyada ayarlanır
    const root = scene.clone(true);
    const copies = new Map<Material, Material>();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as MeshStandardMaterial;
      let mat = copies.get(src);
      if (!mat) {
        if (src.name === "PAVO_Ekran") {
          const screen = new MeshBasicMaterial({ map: src.emissiveMap, toneMapped: false });
          screen.color.setScalar(SCREEN_LEVEL);
          mat = screen;
        } else {
          const copy = src.clone();
          const [env, glow] = TUNE[src.name] ?? [1, 0];
          copy.envMapIntensity = env;
          if (glow > 0) copy.emissive.copy(copy.color).multiplyScalar(glow);
          mat = copy;
        }
        copies.set(src, mat);
      }
      mesh.material = mat;
    });
    const ok = new MeshBasicMaterial({ map: getApprovedTexture(), toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
    ok.color.setScalar(SCREEN_LEVEL * 0.8);
    return { root, ok, materials: [...copies.values(), ok] };
  }, [scene]);

  useEffect(() => () => kit.materials.forEach((m) => m.dispose()), [kit]);

  useFrame(() => {
    kit.ok.opacity = getFlash ? getFlash() : 0;
  });

  const [x, y, z] = PAVO_SCREEN.center;
  return (
    <>
      <primitive object={kit.root} />
      {getFlash && (
        <mesh position={[x, y, z + 0.0003]} material={kit.ok}>
          <planeGeometry args={[...PAVO_SCREEN.size]} />
        </mesh>
      )}
    </>
  );
}

/**
 * Otomatların üzerindeki gerçek ödeme cihazı: PAVO (K41). Gerçek ölçüsündedir (≈ 9,6 × 14,6 cm); modeli üç gerçek
 * fotoğraftan Blender'da üretildi (objects-3d/pavo → public/models/pavo.opt.glb).
 * Grubun başlangıcı cihazın arka montaj yüzüdür: konum olarak takıldığı yüzeydeki nokta verilir.
 * `getFlash` 0–1 döndürürse ekran o oranda "ödeme onaylandı" görünümüne geçer.
 * `world.models.terminal` boşsa ya da dosya yüklenemezse kodla çizilen terminal gösterilir.
 */
export function PavoTerminal({ getFlash, ...props }: TerminalProps) {
  // Kodla çizilen terminalin başlangıcı gövdesinin ortasıdır: arka yüzü montaj yüzeyine otursun diye öne alınır
  const fallback = <PaymentTerminal position={[0, 0, 0.0235]} getFlash={getFlash} />;
  return (
    <group {...props}>
      {MODEL ? (
        <ModelBoundary fallback={fallback}>
          <Model getFlash={getFlash} />
        </ModelBoundary>
      ) : (
        fallback
      )}
    </group>
  );
}
