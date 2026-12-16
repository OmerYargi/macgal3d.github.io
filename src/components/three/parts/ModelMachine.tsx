"use client";

import { Component, useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { BoxGeometry, EdgesGeometry, LineBasicMaterial, MeshStandardMaterial, type Material, type Mesh } from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { PaymentTerminal } from "./PaymentTerminal";
import { flatMaterial } from "./shared";

const SPEC = world.models.machineSpec;

/** Röntgende saydamlaşan malzemeler (Blender'daki adlarıyla). Yaylar, motorlar, etiketler ve tuşlar görünür kalır. */
const SHELL = new Set([
  "Parlak_Siyah",
  "Siyah_Toz_Boya",
  "Bosluk_Siyah",
  "Ic_Kabin",
  "Ic_Kabin_Acik",
  "Bolme_Siyah",
  "Fircali_Celik",
  "Celik_Kontur",
  "Kondenser_Cerceve",
  "Petek",
]);
const GLASS = "Cam";
/**
 * Sahnenin karanlık stüdyosuna uyarlama: [yansıma gücü, kendi renginden ışıma]. Model Blender'da parlak stüdyo
 * ışığına göre boyandı; burada metal yüzeyler ve vitrinin içi bu katsayılar olmadan siyaha gömülür.
 */
const TUNE: Record<string, readonly [env: number, glow: number]> = {
  Siyah_Toz_Boya: [2.2, 0],
  Fircali_Celik: [3.4, 0.12],
  Celik_Kontur: [2, 0],
  Tus_Celik: [2.6, 0.12],
  Yay_Teli: [2, 0.42],
  Yay_Teli_Arka: [2.4, 0.3],
  Ic_Kabin: [1.6, 0.55],
  Ic_Kabin_Acik: [1.4, 0.3],
  Bolme_Siyah: [1.8, 0.6],
  Motor_Siyah: [1.8, 0.6],
  Gobek_Turkuaz: [1.4, 0.4],
  Klips_Kirmizi: [1.2, 0.25],
  Beyaz_Plastik: [1, 0.45],
  // Stok durağındaki ürünler (StockMachine)
  Urun: [0.8, 0.5],
  Urun_Folyo: [1.1, 0.46],
  Urun_Sivi: [1.4, 0.46],
  Urun_Metal: [1.6, 0.46],
};

/** Modelin malzemesinin, `TUNE` katsayıları uygulanmış kopyası (önbellekteki asıl malzemeye dokunulmaz) */
export function tuneMaterial(src: MeshStandardMaterial): MeshStandardMaterial {
  const mat = src.clone();
  // Beyaz ambalaj, parlama açıkken (yüksek seviye) ışık kaynağı gibi taşmasın
  if (src.name.startsWith("Urun")) mat.color.multiplyScalar(0.62);
  const tune = TUNE[src.name];
  if (tune) {
    mat.envMapIntensity = tune[0];
    if (tune[1] > 0) {
      mat.emissive.copy(mat.color).multiplyScalar(tune[1]);
      mat.emissiveMap = mat.map;
      mat.emissiveIntensity = 1;
    }
  }
  return mat;
}

/** Modelde yayların ayrı düğümü: stok durağında yerine dönen yaylar gelir */
const COILS = "Yaylar";

/** Satış döngüsü (sn): ödeme durağındaki telefonun dokunuşuyla (PaymentStop → CYCLE) eş zamanlıdır */
const CYCLE = 3.2;
const OK = { from: 1.15, to: 2.55 } as const;

/**
 * Gerçek otomatın modeli (Blender → public/models/otomat.opt.glb) + üzerine takılan MOBVEND terminali.
 * - Ölçüler, terminalin ve kontrol kartının yeri: site.config.ts → world.models.machineSpec
 * - `getActivity` 0–1: yüksekken (ödeme durağı) her 3,2 sn'de bir terminal onay verir
 * - `getXray` 0–1: gövde saydamlaşır; kenar çizgileri ve kontrol kartı görünür (entegrasyon durağı)
 * - `getFlash` 0–1: verilirse terminalin onayını döngü değil bu değer belirler (stok durağı)
 * - `coils={false}`: modelin kendi yayları gizlenir; `children` otomatın içine eklenir (stok durağının rafları)
 */
export function ModelMachine({
  url,
  getXray,
  getActivity,
  getFlash,
  coils = true,
  reduced = false,
  children,
  ...props
}: {
  url: string;
  getXray?: () => number;
  getActivity?: () => number;
  getFlash?: () => number;
  coils?: boolean;
  reduced?: boolean;
} & ThreeElements["group"]) {
  const xray = !!getXray;
  const { scene } = useGLTF(asset(url), false, true);

  const { model, shell, glass } = useMemo(() => {
    // Önbellekteki sahne değiştirilmez: malzemeler kopyalanıp kopyada ayarlanır
    const root = scene.clone(true);
    const copies = new Map<Material, MeshStandardMaterial>();
    const shellMats: MeshStandardMaterial[] = [];
    const glassMats: { mat: MeshStandardMaterial; opacity: number }[] = [];
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as MeshStandardMaterial;
      let mat = copies.get(src);
      if (!mat) {
        mat = tuneMaterial(src);
        copies.set(src, mat);
        // çift yüzlü saydam malzeme iki kez çizilmesin
        mat.forceSinglePass = true;
        if (src.name === GLASS) {
          mat.depthWrite = false;
          glassMats.push({ mat, opacity: mat.opacity });
        } else if (xray && SHELL.has(src.name)) {
          // Baştan saydam işaretlenir: röntgen başlarken gölgelendirici yeniden derlenmesin
          mat.transparent = true;
          shellMats.push(mat);
        }
      }
      mesh.material = mat;
      if (src.name === GLASS) mesh.renderOrder = 2;
    });
    if (!coils) root.getObjectByName(COILS)?.removeFromParent();
    return { model: root, shell: shellMats, glass: glassMats };
  }, [scene, xray, coils]);

  const x = useMemo(() => {
    const [w, h, d] = SPEC.size;
    return {
      edges: new EdgesGeometry(new BoxGeometry(w, h, d)),
      edgeMat: new LineBasicMaterial({ color: PALETTE.primary, transparent: true, opacity: 0, toneMapped: false }),
      pcb: new MeshStandardMaterial({ color: PALETTE.primary, roughness: 0.55, metalness: 0.1 }),
      chip: new MeshStandardMaterial({ color: PALETTE.ink, roughness: 0.4, metalness: 0.4 }),
      trace: flatMaterial(PALETTE.chrome),
    };
  }, []);

  const sale = useRef({ cycle: -1, on: false });
  const flash = useRef(0);

  useFrame((state) => {
    if (getXray) {
      const k = getXray();
      for (const m of shell) {
        m.opacity = 1 - 0.9 * k;
        m.depthWrite = k < 0.05;
      }
      for (const g of glass) g.mat.opacity = g.opacity * (1 - 0.8 * k);
      x.edgeMat.opacity = 0.9 * k;
    }
    // Onay yalnızca ödeme durağındayken ve döngünün başından itibaren verilir
    const time = state.clock.elapsedTime;
    const cycle = Math.floor(time / CYCLE);
    const t = time - cycle * CYCLE;
    if (cycle !== sale.current.cycle) sale.current = { cycle, on: !reduced && (getActivity ? getActivity() : 0) > 0.35 };
    flash.current = sale.current.on && t > OK.from && t < OK.to ? Math.min(1, (t - OK.from) / 0.15, (OK.to - t) / 0.3) : 0;
  });

  const [bw, bh] = SPEC.boardSize;
  return (
    <group {...props}>
      <primitive object={model} />
      <PaymentTerminal position={[...SPEC.terminal]} scale={SPEC.terminalScale} getFlash={getFlash ?? (() => flash.current)} />
      {children}
      {getXray && (
        <>
          <lineSegments geometry={x.edges} material={x.edgeMat} position={[0, SPEC.size[1] / 2, 0]} />
          <group position={[...SPEC.board]}>
            <mesh material={x.pcb}>
              <boxGeometry args={[bw, bh, 0.008]} />
            </mesh>
            {[
              [-0.2, 0.24, 0.3, 0.17],
              [0.25, 0.2, 0.22, 0.17],
              [-0.12, -0.2, 0.42, 0.14],
            ].map(([cx, cy, w, h], i) => (
              <mesh key={i} position={[cx * bw, cy * bh, 0.01]} material={x.chip}>
                <boxGeometry args={[w * bw, h * bh, 0.012]} />
              </mesh>
            ))}
            {[0.37, 0, -0.37].map((cy) => (
              <mesh key={cy} position={[0, cy * bh, 0.006]} material={x.trace}>
                <boxGeometry args={[0.86 * bw, 0.004, 0.003]} />
              </mesh>
            ))}
          </group>
        </>
      )}
    </group>
  );
}

/** Model dosyası yüklenemezse (ağ hatası, eksik dosya) sahne çökmez: `fallback` gösterilir. */
export class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
