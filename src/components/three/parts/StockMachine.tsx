"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  BoxGeometry,
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
  type Mesh,
} from "three";
import { asset } from "@/lib/base-path";
import { world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { ModelMachine, tuneMaterial } from "./ModelMachine";
import { getGlowTexture } from "./shared";

const MODEL = world.models.products;
const SPEC = world.models.machineSpec;
const { front: FRONT, length: LENGTH, coilY: COIL_Y, railZ: RAIL_Z } = SPEC.coil;

// Ürünler, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/** Raflar tek listede: her şerit (yay) bir ürün taşır */
const LANES = SPEC.shelves.flatMap((shelf) =>
  shelf.x.map((x, i) => ({
    x,
    y: shelf.y,
    product: shelf.products[i],
    turns: shelf.turns[i],
    start: (shelf.start * Math.PI) / 180,
    /** Bir turda ilerlenen yol = iki ürünün arası */
    pitch: LENGTH / (shelf.turns[i] - 1),
  })),
);
/** Şeritte çizilen en fazla ürün: arkadakiler zaten görünmez */
const SLOTS = { high: 7, low: 4 } as const;

/** Döngü (sn): satış → düşüş → boşalan şeridin yeniden dolması. `still`: "hareketi azalt" modunda gösterilen an */
const T = { cycle: 5.6, vendStart: 0.3, vendEnd: 1.2, fall: 0.8, refill: 2.7, step: 0.28, dur: 0.45, empty: 0.5, still: 2.3 } as const;
/** Boşalacak şeritlerin sırası (rastgele görünsün, her seferinde aynı olsun); göz hizasındaki raflardan */
const CRIT_SEQ = [35, 14, 48, 24, 40, 17, 45, 28, 33, 12];
/** Ürünün düşerken rafın önünde aldığı yol ve yerçekimi (otomat sahnede büyütülür; düşüş hızı buna göre) */
const FALL = { forward: 0.06, gravity: 2.65, floor: 0.45 } as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (v: number) => v * v * (3 - 2 * v);
const easeOut = (v: number) => 1 - (1 - v) ** 3;
/** 0–1 arası, her çalıştırmada aynı sahte rastgele sayı */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Stok durağının otomatı: gerçek otomatın modeli (ModelMachine) + dolu raflar.
 * - Ürünler ve dönen yaylar: Blender → public/models/urunler.opt.glb (marka ve yazı yok)
 * - Hangi rafta ne durduğu ve rafların ölçüleri: site.config.ts → world.models.machineSpec.shelves
 * - Her döngüde bir şerit satar (yay bir tur döner, öndeki ürün düşer, terminal onay verir); boşalan şerit kırmızı yanıp
 *   söner ve yeniden dolar. Rafın altındaki ışık yalnızca azalan (amber) ve boşalan (kırmızı) şeritte yanar.
 */
export function StockMachine({
  url,
  getWeight,
  reduced = false,
  lite = false,
}: {
  url: string;
  getWeight: () => number;
  reduced?: boolean;
  lite?: boolean;
}) {
  const { scene } = useGLTF(asset(MODEL), false, true);
  const slots = lite ? SLOTS.low : SLOTS.high;

  const kit = useMemo(() => {
    const copies = new Map<Material, MeshStandardMaterial>();
    const material = (src: Material) => {
      let mat = copies.get(src);
      if (!mat) {
        mat = tuneMaterial(src as MeshStandardMaterial);
        copies.set(src, mat);
      }
      return mat;
    };
    const build = (name: string, count: number) => {
      const out: InstancedMesh[] = [];
      scene.getObjectByName(name)?.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        const inst = new InstancedMesh(mesh.geometry, material(mesh.material as Material), count);
        // Örnekler her kare yer değiştirir; sınır küresi hesaplanmaz
        inst.frustumCulled = false;
        out.push(inst);
      });
      return out;
    };
    // Aynı ürünü taşıyan şeritler tek örnekli ağda toplanır
    const used: Record<string, number> = {};
    const lanes = LANES.map((lane) => {
      const coil = `yay_${lane.turns}`;
      const first = used[lane.product] ?? 0;
      const coilAt = used[coil] ?? 0;
      used[lane.product] = first + slots;
      used[coil] = coilAt + 1;
      return { coil, first, coilAt };
    });
    const parts = Object.fromEntries(Object.entries(used).map(([name, count]) => [name, build(name, count)]));
    const led = new InstancedMesh(
      new BoxGeometry(0.056, 0.005, 0.003),
      new MeshBasicMaterial({ color: PALETTE.surface, toneMapped: false }),
      LANES.length,
    );
    led.frustumCulled = false;
    const halo = new MeshBasicMaterial({
      map: getGlowTexture(),
      color: PALETTE.alert,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    return { lanes, parts, led, halo, meshes: [...Object.values(parts).flat(), led] };
  }, [scene, slots]);

  const haloMesh = useRef<Mesh>(null);
  const flash = useRef(0);
  const state = useRef({ cycle: -1, crit: -1, vend: -1, was: 0, levels: [] as number[] });

  // Kalite seviyesi değişince raflar yeniden kurulur
  useLayoutEffect(() => {
    state.current = {
      cycle: -1,
      crit: -1,
      vend: -1,
      was: 0,
      levels: LANES.map((_, i) => (i % 13 === 5 ? 2 : Math.round(slots - noise(i) * (slots - 3)))),
    };
    return () => {
      for (const mesh of kit.meshes) mesh.dispose();
    };
  }, [kit, slots]);

  const tmp = useMemo(
    () => ({ M: new Matrix4(), q: new Quaternion(), e: new Euler(), v: new Vector3(), s: new Vector3(), c: new Color() }),
    [],
  );

  useFrame((frame) => {
    const st = state.current;
    const w = getWeight();
    const fresh = st.cycle < 0;
    // Durak görünmüyorken raflar yeniden hesaplanmaz
    if (!fresh && w <= 0) return;

    const time = reduced ? T.still : frame.clock.elapsedTime;
    const cycle = Math.floor(time / T.cycle);
    const t = time - cycle * T.cycle;
    const turned = cycle !== st.cycle;
    if (!turned && reduced) return;

    if (turned) {
      // Önceki boş şerit doldu, satılan şeritten bir ürün eksildi; yeni boşalan ve satan şerit seçilir
      if (st.crit >= 0) st.levels[st.crit] = slots;
      if (st.vend >= 0) st.levels[st.vend] = Math.max(2, st.levels[st.vend] - 1);
      st.crit = CRIT_SEQ[cycle % CRIT_SEQ.length];
      st.was = fresh ? 0 : st.levels[st.crit];
      st.levels[st.crit] = 0;
      let best = -1;
      for (let i = 0; i < LANES.length; i++) {
        const j = (i * 11 + cycle * 23) % LANES.length;
        if (j !== st.crit && (best < 0 || st.levels[j] > st.levels[best])) best = j;
      }
      st.vend = best;
      st.cycle = cycle;
    }

    const { M, q, e, v, s, c } = tmp;
    const put = (lane: number, k: number, y: number, z: number, rx: number, scale: number) => {
      const L = LANES[lane];
      // Elle dizilmiş gibi: her ürün hafifçe farklı açıyla durur
      e.set(rx, (noise(lane * 9 + k) - 0.5) * 0.14, 0);
      q.setFromEuler(e);
      v.set(L.x, y, z);
      s.setScalar(Math.max(1e-4, scale));
      M.compose(v, q, s);
      for (const mesh of kit.parts[L.product]) mesh.setMatrixAt(kit.lanes[lane].first + k, M);
    };

    const vp = easeInOut(clamp01((t - T.vendStart) / (T.vendEnd - T.vendStart)));
    let critLevel = 0;

    for (let i = 0; i < LANES.length; i++) {
      // Duran şeritler yalnızca döngü başında yerleştirilir
      if (!turned && i !== st.vend && i !== st.crit) continue;
      const L = LANES[i];
      const level = st.levels[i];
      const y = L.y + 0.002;
      const slotZ = (k: number) => FRONT - L.pitch * (k + 0.5);
      let angle = L.start;
      let shown = level;

      if (i === st.vend && t < T.vendEnd) {
        angle -= vp * Math.PI * 2;
        for (let k = 0; k < slots; k++) put(i, k, y, slotZ(k) + vp * L.pitch, 0, k < level ? 1 : 0);
      } else if (i === st.vend) {
        shown = level - 1;
        for (let k = 0; k < slots; k++) put(i, k, y, slotZ(k), 0, k < level - 1 ? 1 : 0);
        // Öndeki ürün düşer (şeridin son örneği kullanılır), ürün alma gözünün ardında kaybolur
        const ft = t - T.vendEnd;
        const fy = y - FALL.gravity * ft * ft;
        const visible = ft < T.fall && fy > FALL.floor;
        put(i, level - 1, fy, slotZ(0) + L.pitch + FALL.forward * easeOut(clamp01(ft / 0.25)), 1.9 * ft, visible ? 1 : 0);
      } else if (i === st.crit) {
        shown = 0;
        for (let k = 0; k < slots; k++) {
          const p = clamp01((t - T.refill - (slots - 1 - k) * T.step) / T.dur); // önce en arkadaki
          if (p >= 1) shown++;
          // Döngü başında kalan ürünler küçülerek kaybolur, bir anda silinmez
          const left = k < st.was ? 1 - easeInOut(clamp01(t / T.empty)) : 0;
          put(i, k, y + (p > 0 ? (1 - easeOut(p)) * 0.02 : 0), slotZ(k), 0, p > 0 ? 0.55 + 0.45 * easeOut(p) : left);
        }
        critLevel = shown;
      } else {
        for (let k = 0; k < slots; k++) put(i, k, y, slotZ(k), 0, k < level ? 1 : 0);
      }

      e.set(0, 0, angle);
      q.setFromEuler(e);
      v.set(L.x, L.y + COIL_Y, FRONT);
      s.setScalar(1);
      M.compose(v, q, s);
      for (const mesh of kit.parts[kit.lanes[i].coil]) mesh.setMatrixAt(kit.lanes[i].coilAt, M);

      const low = shown <= 2;
      const blinkOn = reduced || Math.sin(time * 18) > -0.2;
      c.copy(shown === 0 ? PALETTE.alert : PALETTE.warn);
      if (shown === 0 && !blinkOn) c.multiplyScalar(0.2);
      kit.led.setColorAt(i, c);
      v.set(L.x, L.y - 0.0185, RAIL_Z);
      q.identity();
      s.setScalar(low ? 1 : 1e-4);
      M.compose(v, q, s);
      kit.led.setMatrixAt(i, M);
    }

    for (const mesh of kit.meshes) mesh.instanceMatrix.needsUpdate = true;
    if (kit.led.instanceColor) kit.led.instanceColor.needsUpdate = true;

    // Boşalan şeridin içindeki kırmızı leke
    const crit = LANES[st.crit];
    haloMesh.current?.position.set(crit.x, crit.y + 0.075, FRONT - 0.1);
    const pulse = reduced ? 1 : 0.6 + 0.4 * Math.sin(time * 9);
    kit.halo.opacity = critLevel === 0 ? 0.95 * clamp01(t / T.empty) * pulse * (0.3 + 0.7 * w) : 0;

    // Terminal: satış sırasında "ödeme onaylandı"
    const f0 = T.vendStart - 0.3;
    const f1 = T.vendEnd + 0.5;
    flash.current = !reduced && t > f0 && t < f1 ? Math.min(1, (t - f0) / 0.15, (f1 - t) / 0.3) : 0;
  });

  return (
    <ModelMachine url={url} coils={false} getFlash={() => flash.current}>
      <group>
        {kit.meshes.map((mesh) => (
          <primitive key={mesh.uuid} object={mesh} />
        ))}
        {/* Camdan (renderOrder 2) önce, gövdeden sonra çizilir */}
        <mesh ref={haloMesh} material={kit.halo} renderOrder={1}>
          <planeGeometry args={[0.17, 0.23]} />
        </mesh>
      </group>
    </ModelMachine>
  );
}
