"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { BackSide, ShaderMaterial, Vector2, Vector4 } from "three";
import { world } from "@/content/site.config";
import { PALETTE } from "../palette";
import { useQuality } from "../quality";
import { scrollState } from "../scroll-store";
import { STOP_ORDER } from "../stops";
import { SCREEN, subjectCenter } from "./stage-layout";

/**
 * Sahnenin ortak zemini: karanlık bir sahne (bkz. docs/DECISIONS.md → K22).
 * - Ortam yansımaları: HDR dosyası indirilmez; karanlık bir kubbe ve birkaç dar ışık şeridinden
 *   (Lightformer) bir kez üretilir. Koyu gövdeler bu şeritlerin yansımasıyla okunur: cam ve metalde
 *   ince parlak çizgiler, mat yüzeyde yumuşak bir kenar.
 * - Işıklar: düşük gökyüzü dolgusu + soğuk beyaz ana ışık + arkadan mavi kenar ışığı. Gölge haritası
 *   yoktur; nesnelerin altında zemine düşen ışık havuzu vardır (parts/ContactShadow).
 * - Zemin: boşlukta uzaklaştıkça kaybolan ince bir ölçü ızgarası (1 m ve 5 m çizgileri, 5 m
 *   kesişimlerinde küçük artı işaretleri). Kamera ilerlerken hız hissini bu ızgara ve toz verir.
 *   Izgara canlıdır (K24): 5 m çizgilerinin yarısında ışık darbeleri akar ve birkaç saniyede bir, o durağın
 *   asıl nesnesinden dışarı doğru bir halka yayılır (cihazın "sinyali"; geçtiği yerde çizgileri parlatır)
 *   — site.config.ts → world.ambience.grid. Metnin durduğu ekran bölgelerinde (stage-layout.ts → SCREEN.zones)
 *   bu hareket kısılır: küçük yazının arkasından parlak çizgi geçmez.
 */
export function Backdrop() {
  return (
    <>
      <Environment resolution={128} frames={1}>
        {/* kubbe: karanlık stüdyo */}
        <mesh scale={60}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={PALETTE.dome} side={BackSide} />
        </mesh>
        {/* tavandaki uzun şerit: cam ve metalde tek, temiz bir yansıma */}
        <Lightformer form="rect" intensity={5.5} color={PALETTE.key} position={[0, 9, 2]} rotation-x={Math.PI / 2} scale={[12, 2.2, 1]} />
        {/* ana ışık şeridi (sol ön) */}
        <Lightformer form="rect" intensity={3.4} color={PALETTE.key} position={[-8, 4, 6]} rotation-y={Math.PI / 3} scale={[3, 8, 1]} />
        {/* mavi kenar ışığı (sağ arka): koyu gövdeleri boşluktan ayırır */}
        <Lightformer form="rect" intensity={2.6} color={PALETTE.rim} position={[9, 3.5, -3]} rotation-y={-Math.PI / 2} scale={[2.4, 7, 1]} />
        {/* arka alçak şerit */}
        <Lightformer form="rect" intensity={1.3} color={PALETTE.key} position={[0, 2.5, -10]} scale={[14, 1.1, 1]} />
      </Environment>
      <hemisphereLight args={[PALETTE.sky, PALETTE.void, 0.34]} />
      <directionalLight position={[-5, 9, 7]} intensity={1.7} color={PALETTE.key} />
      <directionalLight position={[7, 5, -6]} intensity={1.25} color={PALETTE.rim} />
      <GridFloor />
    </>
  );
}

/** Halka: bir tur (sn), yayılma süresi (sn; arada ızgara dinlenir) ve vardığı yarıçap (m) */
const RIPPLE = { every: 7, spread: 5, reach: 30 } as const;

function GridFloor() {
  const { reduced, portrait } = useQuality();
  const live = reduced ? 0 : world.ambience.grid;
  // metin bölgeleri, ekran oranı (0–1) olarak: [metnin sağ kenarı, üst kenarı, yan bilginin sol kenarı, üst kenarı]
  const calm = useMemo(() => {
    const [text, aside] = (portrait ? SCREEN.portrait : SCREEN.wide).zones;
    const wide = !portrait && aside;
    return new Vector4((text[2] + 1) / 2, (text[3] + 1) / 2, wide ? (aside[0] + 1) / 2 : 2, wide ? (aside[3] + 1) / 2 : 0);
  }, [portrait]);
  const ripple = useRef(-1);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: PALETTE.line },
          uPulseColor: { value: PALETTE.primaryOnDark },
          uTime: { value: 0 },
          uLive: { value: 0 },
          // xy: halkanın merkezi (dünya x, z) · z: yarıçap · w: güç
          uRipple: { value: new Vector4(0, 0, 0, 0) },
          uRes: { value: new Vector2(1, 1) },
          uCalm: { value: new Vector4(0, 0, 2, 0) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform vec3 uPulseColor; uniform float uTime; uniform float uLive; uniform vec4 uRipple;
          uniform vec2 uRes; uniform vec4 uCalm;
          varying vec3 vWorld;
          float hash1(float n) { return fract(sin(n * 127.1 + 1.7) * 43758.5453); }
          // çizgi boyunca akan darbe: 36 m'de bir; başı keskin, ~4 m'lik kuyruğu söner; 1,8–4 m/sn
          float pulseAt(float along, float seed) {
            float s = fract(along / 36.0 + uTime * (0.05 + 0.06 * seed) + seed * 7.0);
            float tail = 1.0 - min(s / 0.11, 1.0);
            return tail * tail;
          }
          float line(float coord, float width) {
            float d = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
            return 1.0 - min(d / width, 1.0);
          }
          void main() {
            float minor = max(line(vWorld.x, 1.0), line(vWorld.z, 1.0));
            vec2 g = vWorld.xz / 5.0;
            float mx = line(g.x, 1.1);
            float mz = line(g.y, 1.1);
            float major = max(mx, mz);
            // 5 m kesişimlerindeki artı işaretleri: çizginin, kesişime 0,22 m'den yakın bölümü
            vec2 near = abs(fract(g - 0.5) - 0.5) * 5.0;
            float cross = max(mx * step(near.y, 0.22), mz * step(near.x, 0.22));
            float dist = length(vWorld.xz - cameraPosition.xz);
            float fade = smoothstep(28.0, 3.0, dist);
            // 5 m çizgilerinin yarısında ışık darbeleri (her çizginin hızı, fazı ve yönü farklı); darbe,
            // çizginin kendisinden biraz kalındır
            float hx = hash1(floor(g.x + 0.5) * 1.37);
            float hz = hash1(floor(g.y + 0.5) * 2.11 + 9.0);
            float px = line(g.x, 2.2) * step(0.5, hx) * pulseAt(vWorld.z, hx);
            float pz = line(g.y, 2.2) * step(0.5, hz) * pulseAt(hz > 0.75 ? -vWorld.x : vWorld.x, hz);
            // metnin durduğu ekran bölgelerinde hareket kısılır (sol alt: başlık + metin, sağ alt: yan bilgi)
            vec2 uv = gl_FragCoord.xy / uRes;
            float quiet = (1.0 - smoothstep(uCalm.x - 0.08, uCalm.x, uv.x)) * (1.0 - smoothstep(uCalm.y - 0.1, uCalm.y, uv.y));
            quiet = max(quiet, smoothstep(uCalm.z, uCalm.z + 0.06, uv.x) * (1.0 - smoothstep(uCalm.w - 0.1, uCalm.w, uv.y)));
            float lively = 1.0 - 0.85 * quiet;
            float pulse = max(px, pz) * uLive * lively;
            // yayılan halka: ince bir çizgi + geçtiği yerde ızgarayı parlatan geniş bant
            float reach = distance(vWorld.xz, uRipple.xy);
            float off = abs(reach - uRipple.z);
            float band = (1.0 - smoothstep(0.0, 3.2, off)) * uRipple.w * lively;
            float edge = (1.0 - min(off / (fwidth(reach) * 1.4), 1.0)) * uRipple.w * lively;
            float a = (minor * (0.05 + 0.25 * band) + major * (0.1 + 0.5 * band) + cross * (0.42 + 0.4 * band) + pulse * 0.9 + edge * 0.34) * fade;
            // darbe ve halka çizgisi ışıma eşiğini aşacak kadar parlaktır (bloom açıksa hafifçe ışır)
            float glow = clamp(pulse + edge + band * 0.6, 0.0, 1.0);
            gl_FragColor = vec4(mix(uColor, uPulseColor * (1.0 + 1.3 * max(pulse, edge)), glow), a);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useFrame((s) => {
    const u = material.uniforms;
    u.uLive.value = live;
    s.gl.getDrawingBufferSize(u.uRes.value);
    u.uCalm.value.copy(calm);
    if (live <= 0) {
      u.uRipple.value.w = 0;
      return;
    }
    const t = s.clock.elapsedTime;
    u.uTime.value = t;
    // her turun başında halkanın merkezi, o an en yakın durağın asıl nesnesine alınır
    const turn = Math.floor(t / RIPPLE.every);
    if (turn !== ripple.current) {
      ripple.current = turn;
      const stop = STOP_ORDER[Math.min(STOP_ORDER.length - 1, Math.max(0, Math.round(scrollState.progress)))];
      const center = subjectCenter(stop);
      u.uRipple.value.x = center[0];
      u.uRipple.value.y = center[2];
    }
    const k = Math.min(1, (t - turn * RIPPLE.every) / RIPPLE.spread);
    u.uRipple.value.z = 0.6 + (1 - Math.pow(1 - k, 1.5)) * RIPPLE.reach;
    u.uRipple.value.w = Math.pow(1 - k, 1.2) * live;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, -30]} renderOrder={-2} material={material}>
      <planeGeometry args={[160, 200]} />
    </mesh>
  );
}
