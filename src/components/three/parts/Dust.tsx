"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  CatmullRomCurve3,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { world } from "@/content/site.config";
import { BUDGET, useQuality } from "../quality";
import { PALETTE } from "../palette";
import { STOP_ORDER } from "../stops";
import { motion } from "../motion";
import { seeded } from "./shared";

/**
 * Havada asılı toz: kameranın izlediği yol boyunca dağılmış, çok yavaş süzülen soluk ışık taneleri.
 * Boşluğa derinlik verir; kamera ilerlerken yakındaki taneler hızlı, uzaktakiler yavaş kayar
 * (hareket paralaksı).
 *
 * Hız izleri (K25): kamera duraklar arasında uçarken her tane, o karede ekranda kat ettiği yol kadar
 * UZAR — uzun pozlamalı fotoğraftaki ışık çizgileri gibi. Yakındaki taneler uzun, uzaktakiler kısa iz bırakır;
 * izin yönü tanenin ekrandaki gerçek hareket yönüdür. Durakta taneler yine noktadır.
 * Her tane ekrana dönük küçük bir dörtgendir (tek çizim çağrısı); uzama köşe gölgelendiricisinde, tanenin
 * önceki karedeki ekran konumundan (motion.ts) hesaplanır.
 */
export function Dust() {
  const { tier, reduced } = useQuality();
  const count = BUDGET[tier].dust;

  const geometry = useMemo(() => {
    const path = new CatmullRomCurve3(
      STOP_ORDER.map((k) => new Vector3(...world.cameras[k].position)),
      false,
      "centripetal",
    );
    const rnd = seeded(11);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const p = new Vector3();
    for (let i = 0; i < count; i++) {
      path.getPoint(rnd(), p);
      pos[i * 3] = p.x + (rnd() - 0.5) * 16;
      pos[i * 3 + 1] = Math.max(0.15, p.y + (rnd() - 0.45) * 7);
      pos[i * 3 + 2] = p.z + (rnd() - 0.62) * 18;
      seed[i] = rnd();
    }
    const g = new InstancedBufferGeometry();
    // birim kare: x = hareket yönü boyunca, y = ona dik
    g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute("aCenter", new InstancedBufferAttribute(pos, 3));
    g.setAttribute("aSeed", new InstancedBufferAttribute(seed, 1));
    g.instanceCount = count;
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uRes: { value: new Vector2(1, 1) },
          uColor: { value: PALETTE.line },
          uPrevViewProj: motion.uPrevViewProj,
          uShutter: motion.uShutter,
          // izler, gerçek pozlamanın biraz üstünde uzar: toz küçük ve soluktur, görünür olması için
          uStreak: { value: world.transit.streaks * 1.6 },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aCenter;
          attribute float aSeed;
          uniform float uTime;
          uniform float uPixel;
          uniform vec2 uRes;
          uniform mat4 uPrevViewProj;
          uniform float uShutter;
          uniform float uStreak;
          varying float vA;
          varying vec2 vP;
          varying vec2 vShape;
          void main() {
            vec3 w = aCenter;
            w.x += sin(uTime * 0.07 + aSeed * 6.283) * 0.35;
            w.y += sin(uTime * 0.05 + aSeed * 12.1) * 0.25;
            w.z += cos(uTime * 0.06 + aSeed * 3.7) * 0.35;
            vec4 now = projectionMatrix * viewMatrix * vec4(w, 1.0);
            vec4 was = uPrevViewProj * vec4(w, 1.0);
            float d = now.w;
            vec2 ndc = now.xy / max(now.w, 1e-4);

            // tanenin bu karede ekranda kat ettiği yol (piksel); kameranın arkasından gelen tane iz bırakmaz
            vec2 travel = vec2(0.0);
            if (now.w > 0.05 && was.w > 0.05) travel = (ndc - was.xy / was.w) * 0.5 * uRes * uShutter * uStreak;
            float len = length(travel);
            vec2 dir = len > 1e-3 ? travel / len : vec2(1.0, 0.0);
            float half_ = min(len, 0.24 * uRes.y) * 0.5;
            float radius = 0.5 * (14.0 + 22.0 * aSeed) * uPixel / max(d, 0.5);

            // kapsül: tanenin şimdiki yeri baş, iz arkasında kalır
            vec2 local = vec2(position.x * (radius + half_), position.y * radius);
            vec2 px = dir * (local.x - half_) + vec2(-dir.y, dir.x) * local.y;
            gl_Position = vec4((ndc + px / (0.5 * uRes)) * now.w, now.z, now.w);
            vP = local;
            vShape = vec2(half_, radius);

            // çok yakında ve uzakta söner; tanelerin parlaklığı da farklıdır
            vA = smoothstep(0.5, 2.4, d) * (1.0 - smoothstep(9.0, 30.0, d)) * (0.35 + 0.65 * aSeed);
            // taneler ağır ağır göz kırpar (her birinin hızı ve fazı farklı)
            vA *= 0.7 + 0.3 * sin(uTime * (0.5 + aSeed * 1.3) + aSeed * 40.0);
            // uzayan iz aynı ışığı daha geniş alana yayar: bir miktar soluklaşır (tamamı değil — iz görünsün)
            vA *= mix(1.0, radius / (radius + half_), 0.35);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vA;
          varying vec2 vP;
          varying vec2 vShape;
          void main() {
            float half_ = vShape.x;
            float radius = max(vShape.y, 1e-4);
            // iz eksenindeki doğru parçasına uzaklık (0 = eksen, 1 = kenar)
            float r = length(vec2(max(abs(vP.x) - half_, 0.0), vP.y)) / radius;
            float a = 1.0 - smoothstep(0.0, 1.0, r);
            // iz, kuyruğa doğru söner (nokta hâlindeyken etkisiz)
            float along = clamp((vP.x + half_) / (2.0 * half_ + 1e-3), 0.0, 1.0);
            float tail = mix(1.0, 0.12 + 0.88 * along * along, half_ / (half_ + radius));
            gl_FragColor = vec4(uColor, a * a * vA * tail * 0.5);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((s) => {
    material.uniforms.uPixel.value = s.gl.getPixelRatio();
    s.gl.getDrawingBufferSize(material.uniforms.uRes.value as Vector2);
    if (!reduced) material.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />;
}
