"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Color,
  CylinderGeometry,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
  type Mesh,
  type Object3D,
} from "three";
import { world, type Vec3 } from "@/content/site.config";
import { asset } from "@/lib/base-path";
import { PALETTE } from "../palette";
import { BUDGET, useQuality } from "../quality";
import { stopIndex } from "../stops";
import { weightOf } from "../useStop";
import { FINISH } from "./finish";
import { FlowLine } from "./FlowLine";
import { flatMaterial, seeded } from "./shared";

const MODEL = world.models.fleet;
const I = stopIndex("telemetry");

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/** Lokasyonların merkeze göre yeri (m) — durağın kamerasından bakınca metnin ve rakamların dışında kalacak biçimde */
const SITES: readonly Vec3[] = [
  [-4.5, 0.3, -1.4],
  [-3.0, -0.4, 1.2],
  [-1.8, 0.5, -3.8],
  [1.8, 0.6, -3.9],
  [3.7, 0.45, -2.3],
  [2.75, 0.35, 0.35],
  [0.45, -0.9, 2.5],
];
/** Dikey ekranda dizilim yatayda daralır, derinlikte uzar */
const PORTRAIT: Vec3 = [0.62, 1, 1.15];
/** Lokasyon küresinin yarıçapı ve cihaz düğmesinin boyu (m) */
const HUB = 0.23;
const BEAD = 0.04;
/** Yörüngeler: yarıçap (dosyadaki çizgilerle aynı) ve dönüş hızı (radyan/sn) */
const ORBITS = [
  { r: 0.62, speed: 0.11 },
  { r: 0.92, speed: -0.075 },
  { r: 1.24, speed: 0.05 },
] as const;
const ORBIT_SUM = ORBITS.reduce((sum, o) => sum + o.r, 0);

/**
 * Arıza → uzaktan müdahale döngüsü (sn): cihaz ve lokasyonu kırmızı yanar, yeşile döner, sonra normale iner.
 * İki kanal yarım döngü arayla çalışır. `still`: "hareketi azalt" modunda gösterilen an.
 */
const EVENT = { cycle: 7.6, start: 0.5, fixed: 3.6, end: 5.4, still: 2 } as const;
const CHANNELS = 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const boosted = (c: Color, k: number) => c.clone().multiplyScalar(k);
// Güç 1,3 dolayında tutulur: fazlası, parlama açıkken rengi beyaza kaçırır
const BLUE = boosted(PALETTE.primary, 1.35);
const RED = boosted(PALETTE.alert, 1.3);
const GREEN = boosted(PALETTE.success, 1);
const IDLE = [boosted(PALETTE.primaryOnDark, 0.62), boosted(PALETTE.line, 0.5), boosted(PALETTE.primary, 1.15)] as const;

type Part = { mesh: InstancedMesh; local: Matrix4; lit: boolean };

/**
 * Telemetri durağının filosu (Blender → public/models/filo.opt.glb, K30):
 * - merkezde jiroskop halkaları içinde platform çekirdeği,
 * - çevresinde yedi lokasyon; her biri durum halkalı bir küre,
 * - lokasyonların çevresinde üç yörüngede cihazlar (her düğme bir cihaz).
 * Lokasyonlar ve cihazlar örnekli ağdır: filo kaç cihaz olursa olsun çizim sayısı değişmez.
 */
export function ModelFleet({ url }: { url: string }) {
  const { scene } = useGLTF(asset(url), false, true);
  const { tier, reduced, portrait } = useQuality();
  const count = BUDGET[tier].fleet;
  const center = world.anchors.fleet;

  /** Lokasyonların yeri ve eğimi */
  const sites = useMemo(() => {
    const rnd = seeded(5);
    return SITES.map((p) => {
      const position = new Vector3(...p);
      if (portrait) position.multiply(new Vector3(...PORTRAIT));
      const tilt = new Quaternion().setFromEuler(new Euler(0.1 + rnd() * 0.16, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.22));
      const spin = new Quaternion().setFromEuler(new Euler(0.1 + rnd() * 0.14, 0, (rnd() - 0.5) * 0.2));
      return { position, disc: spin, hub: tilt, scale: 0.92 + rnd() * 0.2 };
    });
  }, [portrait]);

  /** Cihazlar: hangi lokasyon, hangi yörünge, başlangıç açısı, dinlenme rengi */
  const devices = useMemo(() => {
    const rnd = seeded(3);
    const perSite = Math.floor(count / SITES.length);
    return SITES.flatMap((_, site) =>
      ORBITS.flatMap((orbit, o) => {
        const n = Math.round((perSite * orbit.r) / ORBIT_SUM);
        const offset = rnd() * Math.PI * 2;
        return Array.from({ length: n }, (_, k) => {
          const pick = rnd();
          return {
            site,
            orbit: o,
            angle: offset + ((k + (rnd() - 0.5) * 0.55) / n) * Math.PI * 2,
            size: 0.85 + rnd() * 0.3,
            idle: pick < 0.5 ? 0 : pick < 0.68 ? 1 : 2,
          };
        });
      }),
    );
  }, [count]);

  const kit = useMemo(() => {
    const made = new Map<string, Material>();
    const orbitMat = flatMaterial(PALETTE.primaryOnDark, 0.4);
    const lit = new MeshBasicMaterial({ toneMapped: false });
    const material = (mesh: Mesh): Material => {
      const name = (mesh.material as Material).name;
      if (name === "Durum") return lit;
      if (name === "Cizgi") return orbitMat;
      // gltfpack, gölgesi olmayan parçalarda köşe rengini atar
      const shaded = !!mesh.geometry.attributes.color;
      const key = `${name}:${shaded}`;
      let mat = made.get(key);
      if (!mat) {
        const f = FINISH[name];
        mat = f
          ? new MeshStandardMaterial({
              color: f.color,
              metalness: f.metal,
              roughness: f.rough,
              envMapIntensity: f.env,
              emissive: boosted(f.color, f.glow),
              vertexColors: shaded,
            })
          : flatMaterial(name === "Isik_Acik" ? PALETTE.primaryOnDark : PALETTE.primary, 1, name === "Isik_Acik" ? 0.9 : 1.4);
        made.set(key, mat);
      }
      return mat;
    };

    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    /** Dosyadaki bir düğümü `n` kez çizilecek örnekli ağlara çevirir; düğümün içindeki (sıkıştırmadan gelen) ölçek korunur */
    const instanced = (name: string, n: number): Part[] => {
      const node = root.getObjectByName(name);
      if (!node) return [];
      const inverse = node.matrixWorld.clone().invert();
      const out: Part[] = [];
      node.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        const mat = material(mesh);
        const inst = new InstancedMesh(mesh.geometry, mat, n);
        inst.frustumCulled = false;
        out.push({ mesh: inst, local: inverse.clone().multiply(mesh.matrixWorld), lit: mat === lit });
      });
      return out;
    };
    const hubs = instanced("Lokasyon", SITES.length);
    const orbits = instanced("Yorunge", SITES.length);
    const beads = instanced("Cihaz", devices.length);

    // Arızalı cihazı lokasyonuna bağlayan ışıklı çubuk (kanal başına bir tane)
    const beam = new InstancedMesh(new CylinderGeometry(0.0055, 0.0055, 1, 6), new MeshBasicMaterial({ toneMapped: false }), CHANNELS);
    beam.frustumCulled = false;

    const outer = root.getObjectByName("Halka_Dis");
    outer?.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) mesh.material = material(mesh);
    });
    return {
      hubs,
      orbits,
      beads,
      beam,
      orbitMat,
      outer,
      inner: root.getObjectByName("Halka_Ic") as Object3D | undefined,
      core: root.getObjectByName("Cekirdek") as Object3D | undefined,
      meshes: [...hubs, ...orbits, ...beads].map((p) => p.mesh).concat(beam),
    };
  }, [scene, devices]);

  useEffect(
    () => () => {
      for (const mesh of kit.meshes) mesh.dispose();
      kit.beam.geometry.dispose();
    },
    [kit],
  );

  // Lokasyon → çekirdek veri hatları: çekirdeğin yüzeyinde biter
  const feeds = useMemo(
    () =>
      sites.map(({ position: p }) => {
        const at = (k: number, lift: number): Vec3 => [center[0] + p.x * k, center[1] + p.y * k + lift, center[2] + p.z * k];
        const end = 0.64 / p.length();
        return [at(1, 0.16), at(0.62, 0.72), at(0.34, 0.6), at(end, 0.12)];
      }),
    [sites, center],
  );

  const tmp = useMemo(
    () => ({ M: new Matrix4(), P: new Matrix4(), q: new Quaternion(), v: new Vector3(), s: new Vector3(), dir: new Vector3(), c: new Color(), up: new Vector3(0, 1, 0) }),
    [],
  );

  useFrame(({ clock }) => {
    const w = weightOf(I, 1.2);
    kit.orbitMat.opacity = 0.4 * w;
    if (w <= 0) return;
    const time = reduced ? EVENT.still : clock.elapsedTime;
    const { M, P, q, v, s, dir, c, up } = tmp;

    // Jiroskop: dış halka ağır ağır salınır, iç halka ve çekirdek kendi millerinde döner
    kit.outer?.rotation.set(1.12 + 0.07 * Math.sin(time * 0.23), 0.1 * Math.sin(time * 0.17), 0.28);
    if (kit.inner) kit.inner.rotation.z = 0.8 + time * 0.16;
    if (kit.core) kit.core.rotation.x = time * 0.22;

    // Arıza kanalları: hangi cihaz, ne durumda
    const events = Array.from({ length: CHANNELS }, (_, i) => {
      const at = time + (i * EVENT.cycle) / CHANNELS;
      const cycle = Math.floor(at / EVENT.cycle);
      const t = at - cycle * EVENT.cycle;
      // Her döngüde başka bir lokasyondan bir cihaz; iki kanal hiçbir zaman aynı lokasyona düşmez
      const site = (cycle * 3 + i * 2) % SITES.length;
      const first = devices.findIndex((d) => d.site === site);
      const size = Math.floor(devices.length / SITES.length);
      const device = (first + ((cycle * 17 + i * 5) % size)) % devices.length;
      const rise = clamp01((t - EVENT.start) / 0.25) * clamp01((EVENT.end - t) / 0.5);
      const color = t < EVENT.fixed ? RED : GREEN;
      const blink = t < EVENT.fixed && !reduced ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
      return { site: devices[device].site, device, rise, color, blink };
    });

    sites.forEach((site, i) => {
      const e = events.find((x) => x.site === i && x.rise > 0);
      s.setScalar(HUB * site.scale);
      M.compose(site.position, site.hub, s);
      c.copy(BLUE);
      if (e) c.lerp(e.color, e.rise).multiplyScalar(1 - 0.4 * e.rise * (1 - e.blink));
      for (const part of kit.hubs) {
        part.mesh.setMatrixAt(i, P.multiplyMatrices(M, part.local));
        if (part.lit) part.mesh.setColorAt(i, c);
      }
      s.setScalar(1);
      M.compose(site.position, site.disc, s);
      for (const part of kit.orbits) part.mesh.setMatrixAt(i, P.multiplyMatrices(M, part.local));
    });

    devices.forEach((d, i) => {
      const site = sites[d.site];
      const orbit = ORBITS[d.orbit];
      const a = d.angle + time * orbit.speed;
      v.set(Math.cos(a) * orbit.r, 0, Math.sin(a) * orbit.r).applyQuaternion(site.disc).add(site.position);
      const ch = events.findIndex((x) => x.device === i && x.rise > 0);
      const e = ch >= 0 ? events[ch] : null;
      s.setScalar(BEAD * d.size * (e ? 1 + 0.9 * e.rise : 1));
      M.compose(v, site.disc, s);
      c.copy(IDLE[d.idle]);
      if (e) c.lerp(e.color, e.rise).multiplyScalar(e.blink);
      for (const part of kit.beads) {
        part.mesh.setMatrixAt(i, P.multiplyMatrices(M, part.local));
        if (part.lit) part.mesh.setColorAt(i, c);
      }
      if (e) {
        dir.subVectors(v, site.position);
        const length = dir.length();
        q.setFromUnitVectors(up, dir.multiplyScalar(1 / length));
        s.set(e.rise, length - HUB, e.rise);
        v.addScaledVector(dir, -(length - HUB) / 2);
        kit.beam.setMatrixAt(ch, M.compose(v, q, s));
        kit.beam.setColorAt(ch, c);
      }
    });
    events.forEach((e, i) => {
      if (e.rise <= 0) kit.beam.setMatrixAt(i, M.makeScale(1e-4, 1e-4, 1e-4));
    });

    for (const mesh of kit.meshes) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  const intensity = () => weightOf(I, 1.2);

  return (
    <>
      <group position={[...center]}>
        {kit.outer && <primitive object={kit.outer} />}
        {kit.meshes.map((mesh) => (
          <primitive key={mesh.uuid} object={mesh} />
        ))}
      </group>
      {feeds.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.007} packets={3} packetSize={0.026} speed={0.2 + (i % 3) * 0.04} tubeOpacity={0.5} getIntensity={intensity} />
      ))}
    </>
  );
}
