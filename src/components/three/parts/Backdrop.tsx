"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from "three";
import { BUDGET, useQuality } from "../quality";
import { PALETTE } from "../palette";
import { seeded } from "./shared";

/**
 * Sahnenin ortak zemini:
 * - Ortam aydınlatması: HDR dosyası indirilmez; birkaç ışık panelinden (Lightformer) bir kez üretilir.
 * - Yıldız alanı: tek draw call'lık nokta bulutu, nabız gölgelendiricide (CPU yükü yok).
 * - Izgara zemin: uzaklaştıkça kaybolan ince teknik çizgiler (tek düzlem, tek shader).
 */
export function Backdrop() {
  return (
    <>
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color={PALETTE.sky} position={[4, 5, 4]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color={PALETTE.cyan} position={[-5, 2, 2]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 8, -2]} scale={[10, 1, 1]} />
        <Lightformer form="ring" intensity={0.8} color={PALETTE.blue} position={[0, 2, -8]} scale={4} />
      </Environment>
      <hemisphereLight args={[PALETTE.sky, PALETTE.night, 0.7]} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} color="#dfefff" />
      <directionalLight position={[-6, 3, -4]} intensity={1.2} color={PALETTE.cyan} />
      <Stars />
      <GridFloor />
    </>
  );
}

function Stars() {
  const { tier, reduced } = useQuality();
  const count = BUDGET[tier].stars;
  const geometry = useMemo(() => {
    const rnd = seeded(7);
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 90;
      pos[i * 3 + 1] = -4 + rnd() * 40;
      pos[i * 3 + 2] = 20 - rnd() * 110;
      phase[i] = rnd() * Math.PI * 2;
      size[i] = 0.6 + rnd() * 1.8;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aPhase", new BufferAttribute(phase, 1));
    g.setAttribute("aSize", new BufferAttribute(size, 1));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: PALETTE.sky.clone().lerp(PALETTE.white, 0.4) } },
        vertexShader: /* glsl */ `
          attribute float aPhase; attribute float aSize; uniform float uTime; varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = aSize * (34.0 / -mv.z);
            vAlpha = 0.35 + 0.35 * sin(uTime * 0.8 + aPhase);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vAlpha;
            gl_FragColor = vec4(uColor, a);
          }`,
      }),
    [],
  );

  useFrame((s) => {
    if (!reduced) material.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

function GridFloor() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: PALETTE.sky },
          uBase: { value: PALETTE.night2 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform vec3 uBase; varying vec3 vWorld;
          float line(float coord, float width) {
            float d = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
            return 1.0 - min(d / width, 1.0);
          }
          void main() {
            float minor = max(line(vWorld.x, 1.0), line(vWorld.z, 1.0));
            float major = max(line(vWorld.x / 5.0, 1.2), line(vWorld.z / 5.0, 1.2));
            float dist = length(vWorld.xz - cameraPosition.xz);
            float fade = smoothstep(26.0, 3.0, dist);
            float a = (minor * 0.10 + major * 0.22) * fade;
            gl_FragColor = vec4(mix(uBase, uColor, 0.9), a);
          }`,
      }),
    [],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, -30]} renderOrder={-1} material={material}>
      <planeGeometry args={[160, 200]} />
    </mesh>
  );
}
