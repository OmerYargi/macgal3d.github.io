"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CatmullRomCurve3, InstancedBufferAttribute, InstancedBufferGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from "three";
import { world, type StopKey, type Vec3 } from "@/content/site.config";
import { BUDGET, useQuality } from "../quality";
import { PALETTE } from "../palette";
import { scrollState } from "../scroll-store";
import { seeded } from "./shared";
import { railPoints } from "./DataRail";
import { GLYPH_KINDS, GLYPH_SPINS, buildGlyph, type GlyphKind } from "./glyph-shapes";
import { SCREEN, blocked, see, stopViews, type Seen } from "./stage-layout";

/** Kamera bir durağa bu kadar (durak biriminde) yaklaşınca o durağın sembolleri belirmeye başlar / tam görünür */
const APPEAR = { from: 0.92, full: 0.42 } as const;

/** Her durağın çevresinde hangi semboller süzülür (o bölümün konusu) */
const THEME: Record<StopKey, readonly GlyphKind[]> = {
  hero: ["card", "wave", "can", "coin", "shield", "qr"],
  payment: ["wave", "card", "qr", "shield", "coin"],
  wallet: ["card", "coin", "wave", "shield"],
  integration: ["hex", "can", "box", "wave", "card"],
  telemetry: ["wifi", "signal", "pin", "hex"],
  stock: ["box", "can", "signal", "pin"],
  reports: ["coin", "card", "pin", "qr", "shield"],
  platform: ["hex", "shield", "wifi", "chart", "box"],
  applications: ["pin", "can", "wave", "box", "coin"],
  contact: ["wave", "wifi", "card", "shield", "pin"],
};

/** Hacimli biçimler aynı boyda daha iri görünür; biraz küçültülür */
const KIND_SCALE: Partial<Record<GlyphKind, number>> = { box: 0.76, can: 0.9, chart: 0.88, card: 0.8 };

/** Sembol girmeyen hacimler: sahne nesnelerinin çevresi (merkez, yarıçap) */
const KEEP_OUT: readonly (readonly [Vec3, number])[] = [
  [world.anchors.machine, 3.2],
  [world.anchors.wallet, 6.4],
  [world.anchors.brandsRow, 5.5],
  [world.anchors.fleet, 8],
  [world.anchors.stock, 4.2],
  [world.anchors.chart, 4.8],
  [world.anchors.core, 4.2],
  [world.anchors.turntable, 4.8],
  [world.anchors.logo, 5.2],
];

type Spot = { kind: GlyphKind; home: number; center: Vector3; size: number; seen: Seen; motion: [number, number, number, number]; shape: [number, number, number]; look: [number, number] };

const v3 = (p: Vec3) => new Vector3(p[0], p[1], p[2]);

/** Noktanın bir doğru parçasına uzaklığı */
function distToSegment(p: Vector3, a: Vector3, b: Vector3, ab: Vector3, ap: Vector3) {
  ab.subVectors(b, a);
  const t = Math.min(1, Math.max(0, ab.dot(ap.subVectors(p, a)) / Math.max(1e-6, ab.lengthSq())));
  return ab.multiplyScalar(t).add(a).distanceTo(p);
}

/**
 * Sembollerin yerleşimi (her yüklemede aynı: tohumlu rastgele).
 * Her durağın kendi takımı vardır (bütçe duraklara eşit bölünür). Adaylar o durağın kamerasının GÖRDÜĞÜ hacimde
 * (bakış yönünün çevresi, 7–22 m ileride) üretilir; bir aday ancak şu koşulların hepsini sağlarsa kalır:
 *  1. Dünyada: kameranın izlediği yola en az 3,8 m (semboller kameranın içinden geçmez), kamera ile baktığı
 *     nesne arasındaki görüş hattına en az 2,6 m, ana veri hattına ("iplik") en az 1,8 m uzakta; sahne
 *     nesnelerinin çevresinin (KEEP_OUT) dışında.
 *  2. Ekranda, o durağın kamerasından (stage-layout.ts): metin bölgelerine ve durağın asıl nesnesinin üstüne
 *     binmez; takımdaki başka bir sembolle üst üste gelmez (aralarındaki açı, görünen yarıçaplarının
 *     toplamından büyüktür).
 * Koşullar sıkıdır: bir durakta yer kalmazsa o takım eksik kalır (kalabalık istenmez).
 */
function layout(count: number, portrait: boolean): Spot[] {
  if (count === 0) return [];
  const rnd = seeded(29);
  const screen = portrait ? SCREEN.portrait : SCREEN.wide;
  const views = stopViews(portrait);
  const per = Math.max(1, Math.floor(count / views.length));
  const a = new Vector3();
  const b = new Vector3();

  const path = new CatmullRomCurve3(
    views.map((v) => v.from),
    false,
    "centripetal",
  ).getPoints(180);
  const thread = new CatmullRomCurve3(railPoints(portrait).map(v3), false, "centripetal").getPoints(260);
  const keepOut = KEEP_OUT.map(([c, r]) => [v3(c), r] as const);

  const spots: Spot[] = [];
  views.forEach((view, home) => {
    const own: Spot[] = [];
    const kinds = THEME[view.stop];
    for (let tries = 0; own.length < per && tries < 1200; tries++) {
      const kind = kinds[own.length % kinds.length];
      const yaw = Math.atan2(view.fwd.x, view.fwd.z) + (rnd() * 2 - 1) * screen.yaw;
      const pitch = Math.asin(view.fwd.y) + screen.pitch[0] + rnd() * (screen.pitch[1] - screen.pitch[0]);
      const d = 7 + rnd() * 15;
      // boy uzaklıkla büyür (ama onun kadar hızlı değil): yakındaki ekranı kaplamaz, uzaktaki okunur kalır
      const size = (0.5 + rnd() * 0.4) * Math.pow(d / 11, 0.7) * (KIND_SCALE[kind] ?? 1);
      const p = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(d).add(view.from);

      // 1) dünyada
      if (p.y < 0.9 || p.y > 15) continue;
      if (keepOut.some(([c, r]) => c.distanceTo(p) < r)) continue;
      if (path.some((q) => q.distanceTo(p) < 3.8)) continue;
      if (thread.some((q) => q.distanceTo(p) < 1.8)) continue;
      if (distToSegment(p, view.from, view.to, a, b) < 2.6) continue;

      // 2) ekranda (kendi durağının kamerasından); kenardan taşan aday alınmaz
      const q = see(view, p, a);
      if (!q || Math.abs(q[0]) > 1.12 || blocked(view, q, (0.7 * size) / q[2])) continue;
      const crowded = own.some((s) => {
        const gap = Math.hypot((q[0] - s.seen[0]) * view.tanX, (q[1] - s.seen[1]) * view.tanY);
        return gap < 0.75 * (size / q[2] + s.size / s.seen[2]) + 0.05;
      });
      if (crowded) continue;

      const spins = GLYPH_SPINS[kind];
      // kameraya dönük başlar (biraz sapmayla)
      const face = Math.atan2(view.from.x - p.x, view.from.z - p.z) + (rnd() - 0.5) * 0.7;
      own.push({
        kind,
        home,
        center: p,
        size,
        seen: q,
        // [başlangıç açısı, dönüş hızı (rad/sn), salınım genliği (rad), faz]
        motion: [face, spins ? (0.16 + rnd() * 0.2) * (rnd() < 0.5 ? -1 : 1) : 0, spins ? 0.12 : 0.34 + rnd() * 0.22, rnd() * 6.283],
        // [boy, öne-arkaya eğim, yana eğim]
        shape: [size, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.36],
        // [ton: 0 = soğuk beyaz, 1 = vurgu mavisi · parlaklık]
        look: [rnd() < 0.38 ? 1 : 0, 0.62 + rnd() * 0.38],
      });
    }
    spots.push(...own);
  });
  return spots;
}

/**
 * Semboller — boşlukta süzülen "hayalet cam" 3B biçimler (kart, temassız dalga, karekod, kalkan, para, içecek
 * kutusu, koli, somun, kablosuz, sinyal, harita iğnesi, grafik). Arka planı canlandırır ve her bölümün
 * konusunu fısıldar; sahnedeki asıl nesnelerle yarışmaz.
 *
 * Görünüm: yüzeyin kameraya dönük kısmı neredeyse görünmez, kenarlara (bakışa teğet yüzeylere) doğru ışır
 * (Fresnel). Toplamalı karışım kullanılır: derinlik sıralaması gerekmez, sahne nesneleri sembolleri örter.
 * Dönüş, salınım ve süzülme köşe gölgelendiricisinde hesaplanır (her karede CPU'da matris yazılmaz);
 * her sembol türü tek çizim çağrısıdır (toplam 12).
 *
 * Her durağın kendi takımı vardır: kamera o durağa yaklaşırken semboller büyüyerek belirir, uzaklaşırken
 * söner (yolculukta iki takım birbirine karışır). Görünmeyen semboller sıfır boyuta çekilir: piksel maliyeti yok.
 */
export function Glyphs() {
  const { tier, reduced, portrait } = useQuality();
  const gain = world.ambience.glyphs;
  const count = gain > 0 ? BUDGET[tier].glyphs : 0;

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
        fog: true,
        uniforms: {
          ...UniformsUtils.clone(UniformsLib.fog),
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uGain: { value: gain },
          uCool: { value: PALETTE.line },
          uAccent: { value: PALETTE.primary },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aCenter;
          attribute vec4 aMotion;
          attribute vec3 aShape;
          attribute vec3 aLook;
          uniform float uTime;
          uniform float uProgress;
          varying vec3 vN;
          varying vec3 vV;
          varying vec2 vLook;
          varying float vDist;
          mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
          mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
          mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
          void main() {
            float angle = aMotion.x + uTime * aMotion.y + sin(uTime * 0.33 + aMotion.w) * aMotion.z;
            mat3 m = rotY(angle) * rotX(aShape.y + sin(uTime * 0.21 + aMotion.w * 1.3) * 0.08) * rotZ(aShape.z);
            // kendi durağına yakınlık: 0 = görünmez (sıfır boyut), 1 = tam
            float near = 1.0 - smoothstep(${APPEAR.full.toFixed(2)}, ${APPEAR.from.toFixed(2)}, abs(uProgress - aLook.z));
            vec3 p = m * (position * aShape.x * (0.55 + 0.45 * near) * step(0.002, near)) + aCenter;
            p.y += sin(uTime * 0.37 + aMotion.w * 1.7) * 0.2;
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            vN = mat3(viewMatrix) * (m * normal);
            vV = -mv.xyz;
            vLook = vec2(aLook.x, aLook.y * near);
            vDist = length(mv.xyz);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uCool;
          uniform vec3 uAccent;
          uniform float uGain;
          uniform float fogNear;
          uniform float fogFar;
          varying vec3 vN;
          varying vec3 vV;
          varying vec2 vLook;
          varying float vDist;
          void main() {
            // sıkıştırma şart: yuvarlama hatasıyla taban eksiye düşerse pow() tanımsız (NaN) döner ve
            // ışıma (bloom) bu tek pikseli bütün ekrana yayar
            float facing = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
            float rim = pow(1.0 - facing, 2.4);
            // çok yakında söner (kameranın önünde büyüyüp metni boğmasın), sisle birlikte uzakta kaybolur
            float fade = smoothstep(3.0, 6.5, vDist) * (1.0 - smoothstep(fogNear, fogFar, vDist));
            // vurgu tonu doygun olduğu için dolu görünür: biraz soğuk beyaza çekilir ve kısılır
            vec3 tone = mix(uCool, mix(uCool, uAccent, 0.8) * 0.8, vLook.x);
            gl_FragColor = vec4(tone * (0.035 + rim * 0.95) * vLook.y * fade * uGain, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [gain],
  );

  const meshes = useMemo(() => {
    const spots = layout(count, portrait);
    return GLYPH_KINDS.map((kind) => {
      const own = spots.filter((s) => s.kind === kind);
      if (own.length === 0) return null;
      const base = buildGlyph(kind);
      const g = new InstancedBufferGeometry();
      g.setAttribute("position", base.attributes.position);
      g.setAttribute("normal", base.attributes.normal);
      g.setAttribute("aCenter", new InstancedBufferAttribute(new Float32Array(own.flatMap((s) => s.center.toArray())), 3));
      g.setAttribute("aMotion", new InstancedBufferAttribute(new Float32Array(own.flatMap((s) => s.motion)), 4));
      g.setAttribute("aShape", new InstancedBufferAttribute(new Float32Array(own.flatMap((s) => s.shape)), 3));
      g.setAttribute("aLook", new InstancedBufferAttribute(new Float32Array(own.flatMap((s) => [...s.look, s.home])), 3));
      g.instanceCount = own.length;
      return { kind, geometry: g };
    }).filter((m) => m !== null);
  }, [count, portrait]);

  useEffect(() => () => meshes.forEach((m) => m.geometry.dispose()), [meshes]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((s) => {
    material.uniforms.uProgress.value = scrollState.progress;
    if (!reduced) material.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <>
      {meshes.map((m) => (
        <mesh key={m.kind} geometry={m.geometry} material={material} frustumCulled={false} renderOrder={2} />
      ))}
    </>
  );
}
