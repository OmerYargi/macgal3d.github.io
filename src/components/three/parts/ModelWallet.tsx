"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Group,
  type Material,
  type Mesh,
} from "three";
import { asset } from "@/lib/base-path";
import { theme, world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { getWallet, setWallet, subscribeWallet } from "../wallet-store";
import { PaymentTerminal } from "./PaymentTerminal";
import { flatMaterial } from "./shared";

const MODEL = world.models.wallet;
// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/* ------------------------------------------------------------------ yüzeyler */

type Finish = { color: Color; metal: number; rough: number; env: number; glow?: number; opacity?: number };

/**
 * Blender'daki malzeme adı → sahnedeki yüzey (ModelApplications ile aynı düzen). Dosyadaki doku yalnızca gri
 * gölgedir; renkler site.config.ts → theme.scene'den gelir.
 */
const FINISH: Record<string, Finish> = {
  Govde: { color: PALETTE.clay, metal: 0.15, rough: 0.5, env: 1.1 },
  Govde_Koyu: { color: PALETTE.graphiteInset, metal: 0.3, rough: 0.42, env: 1.1 },
  Siyah: { color: PALETTE.ink, metal: 0.2, rough: 0.34, env: 1.2 },
  Celik: { color: PALETTE.steel, metal: 0.75, rough: 0.34, env: 1.8 },
  Krom: { color: PALETTE.chrome, metal: 0.95, rough: 0.22, env: 1.8 },
  Ic: { color: new Color(theme.scene.interior[1]), metal: 0, rough: 0.7, env: 0.8, glow: 0.42 },
  Arac: { color: PALETTE.steel, metal: 0.3, rough: 0.42, env: 1.3 },
  Kumas: { color: PALETTE.clayShade, metal: 0, rough: 0.85, env: 0.9 },
  Yaprak: { color: PALETTE.clay, metal: 0, rough: 0.6, env: 1, glow: 0.06 },
  Urun_1: { color: PALETTE.chrome, metal: 0, rough: 0.5, env: 0.9, glow: 0.12 },
  Urun_2: { color: PALETTE.steel, metal: 0, rough: 0.5, env: 0.9, glow: 0.08 },
  Urun_3: { color: PALETTE.graphite, metal: 0, rough: 0.5, env: 0.9, glow: 0.04 },
  Kart: { color: new Color(theme.scene.products[3]), metal: 0.35, rough: 0.28, env: 1.5, glow: 0.45 },
  Zemin: { color: PALETTE.graphite, metal: 0.4, rough: 0.36, env: 1.1 },
  Cam: { color: PALETTE.line, metal: 0, rough: 0.06, env: 1.2, opacity: 0.12 },
};

/** Kısılabilen malzeme: arkadaki mekânlar karartılır, öndeki tam parlaktır */
type Dimmable = { mat: MeshStandardMaterial | MeshBasicMaterial; color: Color; emissive?: Color; env: number };

/** Nesnenin malzemelerini kendi kopyalarıyla değiştirir (paylaşılmaz: her mekân ayrı kısılır) */
function dress(root: Object3D): Dimmable[] {
  const made = new Map<string, Material>();
  const list: Dimmable[] = [];
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as MeshStandardMaterial;
    let mat = made.get(src.name);
    if (!mat) {
      if (src.name === "Isik" || src.name === "Isik_Mavi") {
        const m = src.name === "Isik" ? flatMaterial(PALETTE.key, 1, 1.15) : flatMaterial(PALETTE.primary, 1, 2.2);
        list.push({ mat: m, color: m.color.clone(), env: 1 });
        mat = m;
      } else {
        const f = FINISH[src.name] ?? FINISH.Govde;
        const m = src.clone();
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
        if (m.map) m.map.anisotropy = 4;
        list.push({ mat: m, color: m.color.clone(), emissive: m.emissive.clone(), env: f.env });
        mat = m;
      }
      made.set(src.name, mat);
    }
    mesh.material = mat;
    if (src.name === "Cam") mesh.renderOrder = 2;
  });
  return list;
}

function dim(list: readonly Dimmable[], k: number) {
  for (const d of list) {
    d.mat.color.copy(d.color).multiplyScalar(k);
    if (d.emissive) {
      const m = d.mat as MeshStandardMaterial;
      m.emissive.copy(d.emissive).multiplyScalar(k);
      m.envMapIntensity = d.env * k;
    }
  }
}

/* ------------------------------------------------------------------ zamanlama ve yerleşim */

/** Adımların anları (sn): katmanlar birleşir · yükleme · okutma · dokunuş · onay · dönüş · hareket kaydı · döngü sonu */
const T = { assemble: 1.3, load: 2.5, tap: 4.9, touch: 5.9, pay: 6.2, leave: 7.1, track: 7.9, end: 10.6 } as const;
/** Halkadaki dilim sayısı ve bir alışverişten sonra yanan dilim (temsilî) */
const FULL = 16;
const AFTER = 13;
const VENUES = ["Spor", "Fabrika", "Sirket"] as const;
/** Öndeki mekânın zeminden yüksekliği (terminal yuvaları buna göre kayar) */
const FLOAT = 0.16;
/**
 * Kartın ve halkanın yeri; `size`: mekânlara göre kaç kat büyük gösterildiği (sahnenin asıl nesnesi karttır).
 * Geniş ekranda platformun solundaki boşlukta, dikey ekranda öndeki mekânın üstünde durur.
 */
const HERO = {
  wide: { home: new Vector3(-1.8, 1.62, 0.75), size: 1.32 },
  portrait: { home: new Vector3(-0.12, 1.98, 0.2), size: 1.2 },
} as const;
const CARD_YAW = -0.1;
/** Panelden gelen hat: ekranın üstünden halkanın tepesine iner */
const feed = ({ home, size }: { home: Vector3; size: number }) =>
  [new Vector3(-1.1, 3.98, -2.95), new Vector3(-0.7, 2.58, -1.75), new Vector3(-0.2, 1.48, -0.45), new Vector3(0, 0.57 * size, 0)].map((p) => p.add(home));
/** Terminal, okutma anı uzaktan da okunsun diye yuvasına göre bu kat büyük takılır */
const TERMINAL = 1.7;
const PULSES = 7;
const BOXES = 4;
const BELT = { x: -0.7, y: 0.494, z: 0.2, half: 0.84, speed: 0.16 } as const;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** [-1,5 … 1,5] aralığına sarar (üç mekânlık döner düzen) */
const wrap = (d: number) => d - 3 * Math.round(d / 3);

/**
 * Personel Kart durağı (Blender → public/models/personel-kart.opt.glb, K32).
 * Üç mekân, üstünde durdukları dev kartlarla birlikte döner bir düzende sıralanır; öndekinin üstünde
 * personel kartı ve bakiye halkası durur. Dört adım sırayla oynar ve metin katmanına bildirilir (wallet-store):
 *  Tanımla (kartın katmanları birleşir) → Yükle (halka dolar) → Okut (kart terminale gider, onay, ürün) →
 *  Takip et (hareket panele döner; halkadan tutar eksilmiştir).
 * Dosyada marka ya da yazı yoktur (kartta yalnızca M işareti); terminaller `Terminal_*` yuvalarına takılan
 * sitenin kendi terminalidir.
 */
export function ModelWallet({ reduced, portrait, getWeight }: { reduced: boolean; portrait: boolean; getWeight: () => number }) {
  const { scene } = useGLTF(asset(MODEL), false, true);
  // "Hareketi azalt" modunda kare istenmeden çizilmez: mekân seçilince bir kare isteriz
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => subscribeWallet(() => invalidate()), [invalidate]);
  useEffect(() => () => setWallet({ step: -1 }), []);

  const hero = portrait ? HERO.portrait : HERO.wide;

  const kit = useMemo(() => {
    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    const take = (name: string) => {
      const o = root.getObjectByName(name);
      if (!o) throw new Error(`personel-kart modeli: ${name} bulunamadı`);
      return o;
    };

    const venues = VENUES.map((key) => {
      const node = take(`Mekan_${key}`);
      const slot = take(`Terminal_${key}`);
      const product = take(`Urun_${key}`);
      const dims = dress(node);
      dress(product);
      return {
        node,
        dims,
        product,
        terminal: { position: slot.position.clone(), quaternion: slot.quaternion.clone(), scale: slot.scale.clone().multiplyScalar(TERMINAL) },
        exit: take(`Cikis_${key}`).position.clone(),
      };
    });

    const layers = ["Kart_On", "Kart_Anten", "Kart_Arka"].map((n) => {
      const o = take(n);
      dress(o);
      return o;
    });
    const rail = take("Halka");
    dress(rail);

    // Halkanın dilimleri: tek çizim çağrısı, dilim başına renk
    const parts: Mesh[] = [];
    take("Dilim").traverse((o) => {
      if ((o as Mesh).isMesh) parts.push(o as Mesh);
    });
    const part = parts[0];
    const ring = new InstancedMesh(part.geometry, new MeshBasicMaterial({ toneMapped: false }), FULL);
    const spin = new Matrix4();
    for (let i = 0; i < FULL; i++) {
      ring.setMatrixAt(i, spin.makeRotationZ((-2 * Math.PI * (i + 0.5)) / FULL).multiply(part.matrixWorld));
      ring.setColorAt(i, PALETTE.graphite);
    }
    ring.frustumCulled = false;

    // Bandın üstünde akan koliler (üretim mekânına eklenir; onunla birlikte kısılır)
    const proto = take("Koli");
    venues[1].dims.push(...dress(proto));
    const boxes = Array.from({ length: BOXES }, () => {
      const b = proto.clone(true);
      venues[1].node.add(b);
      return b;
    });
    const gym = take("Bant_Spor");
    const belt = take("Bant_Fabrika");

    const curve = new CatmullRomCurve3(feed(hero), false, "centripetal");
    const pulses = new InstancedMesh(new SphereGeometry(0.026, 10, 8), flatMaterial(PALETTE.primaryOnDark, 1, 2.4), PULSES);
    pulses.frustumCulled = false;
    return {
      venues,
      layers,
      rail,
      ring,
      boxes,
      gym: { node: gym, base: gym.position.clone(), dir: new Vector3(0, 0, 1).applyQuaternion(gym.quaternion) },
      belt: { node: belt, base: belt.position.clone() },
      robot: ["Robot_Taban", "Robot_Kol", "Robot_Onkol", "Robot_Bilek"].map(take),
      curve,
      tube: new TubeGeometry(curve, 48, 0.007, 6, false),
      feedMat: flatMaterial(PALETTE.primary, 0.5, 2),
      pulses,
      rings: Array.from(
        { length: 3 },
        () => new MeshBasicMaterial({ color: PALETTE.primaryOnDark.clone().multiplyScalar(2.2), transparent: true, opacity: 0, side: DoubleSide, toneMapped: false, depthWrite: false }),
      ),
      on: PALETTE.primary.clone().multiplyScalar(2.2),
      off: PALETTE.graphite.clone(),
    };
  }, [scene, hero]);

  const slots = useRef<(Group | null)[]>([]);
  const items = useRef<(Group | null)[]>([]);
  const nfc = useRef<(Mesh | null)[]>([]);
  const card = useRef<Group>(null);
  const balance = useRef<Group>(null);
  const sim = useRef({ t: 0, life: 0, pos: 0, venue: 0, flash: 0, lit: -1 });
  const tmp = useMemo(
    () => ({
      dummy: new Object3D(),
      tap: new Vector3(),
      v: new Vector3(),
      from: new Quaternion(),
      to: new Quaternion(),
      tilt: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.12),
      color: new Color(),
    }),
    [],
  );

  useFrame((_, dt) => {
    const s = sim.current;
    const w = getWeight();
    if (w <= 0.001) {
      // Durak görünmüyor: döngü bir sonraki gelişte baştan başlar
      s.t = 0;
      setWallet({ step: -1 });
      return;
    }
    const delta = Math.min(dt, 0.05);
    const store = getWallet();

    /* --- zaman --- */
    if (store.venue !== s.venue) {
      s.venue = store.venue;
      s.t = 0;
    }
    const gap = wrap(s.venue - s.pos);
    s.pos += reduced ? gap : gap * (1 - Math.exp(-3.4 * delta));
    if (reduced) {
      s.t = T.tap; // durağan an: kart tanımlı, halka dolu
    } else {
      s.life += delta;
      if (Math.abs(gap) < 0.12 && w > 0.35) s.t += delta;
      if (s.t >= T.end) {
        s.t = 0;
        if (!store.manual) {
          s.venue = (s.venue + 1) % VENUES.length;
          setWallet({ venue: s.venue });
        }
      }
      setWallet({ step: w < 0.35 ? -1 : s.t < T.load ? 0 : s.t < T.tap ? 1 : s.t < T.track ? 2 : 3 });
    }
    const t = s.t;

    /* --- mekânlar: öndeki tam boy ve parlak, arkadakiler küçük ve kısık (dikey ekranda yalnızca öndeki) --- */
    kit.venues.forEach((v, i) => {
      const g = slots.current[i];
      if (!g) return;
      const a = wrap(i - s.pos) * ((2 * Math.PI) / 3);
      const front = clamp((Math.cos(a) + 0.5) / 1.5);
      const k = ease(front);
      g.position.set(Math.sin(a) * 4 - 0.6 * (1 - k), FLOAT + 0.5 * (1 - k), (Math.cos(a) - 1) * 2.3);
      g.scale.setScalar(portrait ? Math.max(0.001, ease((front - 0.35) / 0.65)) : 0.58 + 0.42 * k);
      g.visible = !portrait || front > 0.36;
      dim(v.dims, 0.36 + 1.09 * k);
    });

    /* --- mekânın kendi hareketi: koşu bandı, üretim bandı, robot kol --- */
    kit.gym.node.position.copy(kit.gym.base).addScaledVector(kit.gym.dir, (s.life * 0.45) % 0.1);
    kit.belt.node.position.copy(kit.belt.base);
    kit.belt.node.position.x += (s.life * BELT.speed) % 0.1;
    kit.boxes.forEach((b, i) => {
      const u = ((i + 0.5) / BOXES + (s.life * BELT.speed) / (2 * BELT.half)) % 1;
      b.position.set(BELT.x - BELT.half + u * 2 * BELT.half, BELT.y, BELT.z);
      b.scale.setScalar(Math.max(0.001, ease(Math.min(u, 1 - u) * 12)));
    });
    const reach = Math.sin(s.life * 1.1);
    kit.robot[0].rotation.y = 0.35 + Math.sin(s.life * 0.55) * 0.4;
    kit.robot[1].rotation.x = 0.28 + reach * 0.1;
    kit.robot[2].rotation.x = 0.08 + reach * 0.12;
    kit.robot[3].rotation.x = -0.36 - reach * 0.22;

    /* --- kart: katmanlar birleşir → halkada bekler → terminale gider → döner --- */
    const { terminal } = kit.venues[s.venue];
    const open = reduced ? 0 : 1 - span(t, T.assemble, T.load - 0.15);
    const enter = reduced ? 1 : ease(t / 0.5);
    const leave = reduced ? 1 : 1 - span(t, T.end - 0.4, T.end);
    const fly = reduced ? 0 : span(t, T.tap, T.touch) * (1 - span(t, T.leave, T.track));
    kit.layers[0].position.set(-0.3 * open, -0.07 * open, 0.36 * open);
    kit.layers[2].position.set(0.3 * open, 0.07 * open, -0.36 * open);
    if (card.current) {
      const c = card.current;
      const arc = Math.sin(fly * Math.PI);
      tmp.tap.set(-0.2, -0.1, 0.16).applyQuaternion(terminal.quaternion).add(terminal.position);
      tmp.tap.y += FLOAT;
      c.position.lerpVectors(hero.home, tmp.tap, fly);
      c.position.y += arc * 0.16 + Math.sin(s.life * 1.2) * 0.012 * (1 - fly);
      c.position.z += arc * 0.45;
      tmp.from.setFromAxisAngle(tmp.v.set(0, 1, 0), CARD_YAW + 0.5 * open + Math.sin(s.life * 0.6) * 0.07);
      tmp.to.copy(terminal.quaternion).multiply(tmp.tilt);
      c.quaternion.slerpQuaternions(tmp.from, tmp.to, fly);
      c.scale.setScalar(Math.max(0.001, enter * leave * (hero.size + (0.46 - hero.size) * fly)));
    }

    /* --- bakiye halkası: yüklemede dolar, onayda eksilir --- */
    const ringIn = reduced ? 1 : span(t, T.load - 0.35, T.load + 0.35) * leave;
    const lit = reduced ? FULL : t < T.pay ? FULL * clamp((t - T.load - 0.3) / (T.tap - T.load - 0.7)) : FULL - (FULL - AFTER) * span(t, T.pay, T.pay + 0.7);
    balance.current?.scale.setScalar(Math.max(0.001, ringIn * hero.size));
    if (lit !== s.lit) {
      s.lit = lit;
      for (let i = 0; i < FULL; i++) kit.ring.setColorAt(i, tmp.color.copy(kit.off).lerp(kit.on, clamp(lit - i)));
      if (kit.ring.instanceColor) kit.ring.instanceColor.needsUpdate = true;
    }

    /* --- panel hattı: yüklemede aşağı, hareket kaydında yukarı akan ışıklar --- */
    const down = reduced ? 0 : span(t, T.load - 0.2, T.load + 0.2) * (1 - span(t, T.tap - 0.5, T.tap - 0.1));
    const up = reduced ? 0 : span(t, T.track - 0.2, T.track + 0.1) * (1 - span(t, T.end - 0.7, T.end - 0.3));
    const flow = Math.max(down, up);
    kit.feedMat.opacity = (0.16 + 0.5 * flow) * ringIn;
    for (let i = 0; i < PULSES; i++) {
      const u = (i / PULSES + s.life * 0.75) % 1;
      kit.curve.getPoint(up > down ? 1 - u : u, tmp.dummy.position);
      tmp.dummy.scale.setScalar(Math.max(0.0001, flow * Math.min(1, u * 6, (1 - u) * 6)));
      tmp.dummy.updateMatrix();
      kit.pulses.setMatrixAt(i, tmp.dummy.matrix);
    }
    kit.pulses.instanceMatrix.needsUpdate = true;

    /* --- ödeme anı: temassız halkaları, yeşil onay, çıkan ürün --- */
    s.flash = reduced ? 0 : span(t, T.pay - 0.1, T.pay + 0.1) * (1 - span(t, T.leave, T.leave + 0.6));
    nfc.current.forEach((r, i) => {
      if (!r) return;
      const local = reduced ? 0 : (t - T.touch + 0.15 - i * 0.2) / 0.9;
      const on = local > 0 && local < 1;
      r.visible = on;
      if (!on) return;
      r.position.set(0, 0, 0.05).applyQuaternion(terminal.quaternion).add(terminal.position);
      r.position.y += FLOAT;
      r.quaternion.copy(terminal.quaternion);
      r.scale.setScalar(0.9 + local * 3.4);
      kit.rings[i].opacity = (1 - local) * 0.9;
    });
    items.current.forEach((g, i) => {
      if (!g) return;
      const show = i === s.venue && !reduced ? span(t, T.pay + 0.2, T.pay + 1.3) * (1 - span(t, T.end - 0.7, T.end - 0.1)) : 0;
      g.visible = show > 0.001;
      if (!g.visible) return;
      const from = kit.venues[i].exit;
      g.position.set(from.x - 0.34 * show, FLOAT + from.y + (0.62 - from.y) * show, from.z + 0.72 * show);
      g.scale.setScalar(0.4 + 1.3 * show);
      g.rotation.y = s.life * 0.9;
    });
  });

  return (
    <>
      {kit.venues.map((v, i) => (
        <group key={VENUES[i]} ref={(el) => void (slots.current[i] = el)}>
          <primitive object={v.node} />
          <PaymentTerminal
            position={v.terminal.position}
            quaternion={v.terminal.quaternion}
            scale={v.terminal.scale}
            getFlash={() => (sim.current.venue === i ? sim.current.flash : 0)}
          />
        </group>
      ))}
      {kit.venues.map((v, i) => (
        <group key={VENUES[i]} ref={(el) => void (items.current[i] = el)} visible={false}>
          <primitive object={v.product} />
        </group>
      ))}
      <group ref={card}>
        {kit.layers.map((l) => (
          <primitive key={l.name} object={l} />
        ))}
      </group>
      <group ref={balance} position={hero.home} rotation-y={CARD_YAW}>
        <primitive object={kit.rail} />
        <primitive object={kit.ring} />
      </group>
      <mesh geometry={kit.tube} material={kit.feedMat} />
      <primitive object={kit.pulses} />
      {kit.rings.map((mat, i) => (
        <mesh key={i} ref={(el) => void (nfc.current[i] = el)} material={mat} visible={false}>
          <ringGeometry args={[0.09, 0.096, 64]} />
        </mesh>
      ))}
    </>
  );
}
