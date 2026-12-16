"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BackSide, CylinderGeometry, ShaderMaterial } from "three";
import { world } from "@/content/site.config";
import { useQuality } from "../quality";
import { PALETTE } from "../palette";

/** Perdenin yarıçapı ve yüksekliği (metre); kameranın uzak düzlemi 160 m'dir */
const RADIUS = 96;
const HEIGHT = 64;

/**
 * Ufuk perdesi — dünyanın çok uzağında, yolculuk yönünü saran yarım silindirde ağır ağır dalgalanan soluk
 * ışık perdeleri (kutup ışığı gibi dikey çizgili). Boşluğa derinlik ve yavaş bir hareket verir; sahnedeki hiçbir
 * nesneye değmez (bkz. docs/DECISIONS.md → K24).
 *
 * Tek çizim çağrısı; desen gölgelendiricide gürültüden üretilir (doku yok): etek çizgisi dalgalanan, yukarı
 * doğru sönen, ince dikey lifli perdeler. Çok koyu tonlarda renk basamağı
 * (banding) görünmesin diye piksel başına küçük bir titreşim eklenir. Yalnızca "high" seviyede çizilir.
 */
export function Aurora() {
  const { tier, reduced } = useQuality();
  const gain = world.ambience.aurora;
  const on = gain > 0 && tier === "high";

  const geometry = useMemo(() => new CylinderGeometry(RADIUS, RADIUS, HEIGHT, 64, 1, true, Math.PI - 2.0, 4.0), []);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: BackSide,
        blending: AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uGain: { value: gain },
          uDeep: { value: PALETTE.primaryDark },
          uGlow: { value: PALETTE.primary },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uGain;
          uniform vec3 uDeep;
          uniform vec3 uGlow;
          varying vec3 vWorld;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.03 + 7.1) * 0.3 + noise(p * 4.1 + 13.7) * 0.15; }
          void main() {
            // silindir üzerindeki konum: çevre boyunca açı, yerden yükseklik
            float a = atan(vWorld.x, -(vWorld.z + 30.0));
            float h = vWorld.y;
            float t = uTime * 0.03;
            // Desen yalnızca AÇIYA bağlı gürültülerden kurulur; dikey kesit çözümseldir (etekte yumuşak başlar,
            // yukarı doğru üstel söner). Böylece gürültü hücrelerinin yatay kenarları "kutu kutu" görünmez.
            // perdenin nerede yandığı: açı boyunca ağır ağır kayan geniş kütleler
            float mass = smoothstep(0.3, 0.8, fbm(vec2(a * 2.6 + t, t * 0.7)));
            // etek çizgisi dalgalanır
            float foot = 2.5 + 9.0 * fbm(vec2(a * 3.4 - t * 0.8, 5.0 + t * 0.4));
            float up = h - foot;
            float reach = 6.0 + 10.0 * fbm(vec2(a * 5.0 + 3.0, t));
            float body = smoothstep(-3.5, 2.5, up) * exp(-max(up, 0.0) / reach);
            // ince dikey lifler (hafifçe kıvrılır)
            float rays = noise(vec2(a * 46.0 + fbm(vec2(a * 6.0, t * 2.0)) * 3.0, h * 0.02 + t));
            // yan uçlarda kaybolur (silindirin kenarı görünmez)
            float v = mass * body * (0.5 + 0.5 * rays) * (1.0 - smoothstep(1.4, 2.0, abs(a)));
            vec3 col = mix(uDeep, uGlow, clamp(body * 1.2, 0.0, 1.0)) * v * 0.1 * uGain;
            // renk basamağını gizleyen titreşim: koyu tonlarda sRGB eğrisi dik olduğundan doğrusal uzayda çok
            // küçük tutulur (ekranda yaklaşık ±1 basamak)
            col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.0006 * step(0.0005, v);
            gl_FragColor = vec4(max(col, 0.0), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [gain],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((s) => {
    if (!reduced) material.uniforms.uTime.value = s.clock.elapsedTime;
  });

  if (!on) return null;
  return <mesh geometry={geometry} material={material} position={[0, HEIGHT / 2 - 2, -30]} frustumCulled={false} renderOrder={-3} />;
}
