"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CylinderGeometry, InstancedBufferAttribute, InstancedBufferGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { BUDGET, useQuality } from "../quality";
import { PALETTE } from "../palette";
import { seeded } from "./shared";
import { blocked, see, stopViews } from "./stage-layout";

/** İzlerin kat ettiği yol: dünyanın önünden (z = +16) arkasına (z = -92) */
const FROM_Z = 16;
const RANGE = 108;
/** İz bu uzaklıktan yakınken okunur; ekran kuralları (metin, asıl nesne) bu menzilde uygulanır */
const NEAR = 24;

/**
 * Veri izleri — uzakta, yolculuk yönünde (−Z) akıp giden ince ışık çizgileri: başı parlak, kuyruğu sönen
 * "kayan" veri paketleri. Arka plana sürekli bir akış hissi verir (bkz. docs/DECISIONS.md → K24).
 *
 * Her iz düz bir şeritte ilerler. Şeritler kameraların ve sahne nesnelerinin en az 5 m uzağından geçer; ayrıca
 * hiçbir durakta metnin ya da durağın asıl nesnesinin üstünden geçmez (stage-layout.ts).
 * Konum köşe gölgelendiricisinde zamandan hesaplanır (CPU'da kare başına iş yok); hepsi tek çizim çağrısıdır.
 * "Hareketi azalt" modunda hiç çizilmez (donmuş bir iz anlamsızdır).
 */
export function Streaks() {
  const { tier, reduced, portrait } = useQuality();
  const gain = world.ambience.streaks;
  const count = gain > 0 && !reduced ? BUDGET[tier].streaks : 0;

  const geometry = useMemo(() => {
    if (count === 0) return null;
    const rnd = seeded(53);
    const views = stopViews(portrait);
    // şeritlerin uzak durması gereken noktalar: kameralar, baktıkları yerler ve sahne merkezleri
    const avoid: Vector3[] = views.flatMap((v) => [v.from, v.to]);
    for (const a of Object.values(world.anchors) as Vec3[]) avoid.push(new Vector3(...a));
    const tmp = new Vector3();

    const start = new Float32Array(count * 3);
    const dir = new Float32Array(count * 3);
    const lane = new Float32Array(count * 4);
    const tone = new Float32Array(count);
    const d = new Vector3();
    const p = new Vector3();
    let found = 0;
    for (let i = 0, tries = 0; i < count && tries < count * 400; tries++) {
      const x = (rnd() - 0.5) * 46;
      const y = 1.4 + rnd() * 15;
      // yön: −Z, birkaç derece sapmayla (hepsi paralel olursa çizgi çizgi görünür)
      d.set((rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.05, -1).normalize();
      // şerit boyunca hiçbir noktaya 5 m'den fazla yaklaşmasın
      const near = avoid.some((a) => {
        const t = (FROM_Z - a.z) / -d.z;
        return p.set(x, y, FROM_Z).addScaledVector(d, t).distanceTo(a) < 5;
      });
      if (near) continue;
      // şerit, hiçbir durak kamerasında (yakınken) metnin ya da asıl nesnenin üstünden geçmesin
      let crosses = false;
      for (let t = 0; t <= RANGE && !crosses; t += 1.5) {
        p.set(x, y, FROM_Z).addScaledVector(d, t);
        crosses = views.some((v) => {
          const q = see(v, p, tmp, NEAR);
          return q !== null && blocked(v, q, 0.02);
        });
      }
      if (crosses) continue;
      start.set([x, y, FROM_Z], i * 3);
      dir.set([d.x, d.y, d.z], i * 3);
      // [uzunluk (m), hız (m/sn), faz, —]
      lane.set([2.4 + rnd() * 4.6, 6 + rnd() * 8, rnd(), 0], i * 4);
      tone[i] = rnd() < 0.45 ? 1 : 0;
      found = ++i;
    }

    const g = new InstancedBufferGeometry();
    // birim tüp: y = 0 kuyruk ucu, y = 1 baş
    const tube = new CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, 0.5, 0);
    g.setAttribute("position", tube.attributes.position);
    g.setIndex(tube.index);
    g.setAttribute("aStart", new InstancedBufferAttribute(start, 3));
    g.setAttribute("aDir", new InstancedBufferAttribute(dir, 3));
    g.setAttribute("aLane", new InstancedBufferAttribute(lane, 4));
    g.setAttribute("aTone", new InstancedBufferAttribute(tone, 1));
    g.instanceCount = found;
    return g;
  }, [count, portrait]);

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
          uGain: { value: gain },
          uCool: { value: PALETTE.surface },
          uAccent: { value: PALETTE.primary },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aStart;
          attribute vec3 aDir;
          attribute vec4 aLane;
          attribute float aTone;
          uniform float uTime;
          varying float vAlong;
          varying float vLife;
          varying float vTone;
          varying float vDist;
          void main() {
            // yolun 1,5 katı kadar bir döngü: son üçte birde iz görünmez (aralıklı geçişler)
            float t = fract(uTime * aLane.y / ${(RANGE * 1.5).toFixed(1)} + aLane.z) * 1.5;
            vec3 head = aStart + aDir * (t * ${RANGE.toFixed(1)});
            vec3 side = normalize(cross(aDir, vec3(0.0, 1.0, 0.0)));
            vec3 up = cross(side, aDir);
            // kuyruğa doğru incelir
            float radius = 0.026 * (0.3 + 0.7 * position.y);
            vec3 p = head - aDir * ((1.0 - position.y) * aLane.x) + (side * position.x + up * position.z) * radius;
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            vAlong = position.y;
            vLife = step(t, 1.0) * smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.93, 1.0, t));
            vTone = aTone;
            vDist = length(mv.xyz);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uCool;
          uniform vec3 uAccent;
          uniform float uGain;
          uniform float fogNear;
          uniform float fogFar;
          varying float vAlong;
          varying float vLife;
          varying float vTone;
          varying float vDist;
          void main() {
            float fade = vLife * smoothstep(2.5, 6.0, vDist) * (1.0 - smoothstep(fogNear, fogFar * 1.15, vDist));
            // kuyruk söner; baş, ışıma eşiğini aşacak kadar parlaktır
            float along = clamp(vAlong, 0.0, 1.0);
            float glow = pow(along, 2.6) * 0.9 + smoothstep(0.9, 1.0, along) * 1.6;
            gl_FragColor = vec4(mix(uCool, uAccent, vTone) * glow * fade * uGain, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [gain],
  );

  useEffect(() => () => geometry?.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((s) => {
    material.uniforms.uTime.value = s.clock.elapsedTime;
  });

  if (!geometry) return null;
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}
