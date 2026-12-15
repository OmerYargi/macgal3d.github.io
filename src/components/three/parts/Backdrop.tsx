"use client";

import { useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { BackSide, ShaderMaterial } from "three";
import { PALETTE } from "../palette";

/**
 * Sahnenin ortak zemini: aydınlık bir ürün stüdyosu.
 * - Ortam aydınlatması: HDR dosyası indirilmez; açık gri bir kubbe ve birkaç ışık panelinden
 *   (Lightformer = softbox) bir kez üretilir. Parlak yüzeylerdeki yansımalar buradan gelir.
 * - Işıklar: gökyüzü/zemin dolgusu + bir ana ışık + bir karşı dolgu. Gölge haritası yoktur;
 *   temas gölgeleri nesnelerin altındaki yumuşak lekelerdir (parts/ContactShadow).
 * - Zemin: sayfa rengiyle aynı; üzerinde uzaklaştıkça kaybolan ince bir ölçü ızgarası
 *   (1 m ve 5 m çizgileri, 5 m kesişimlerinde küçük artı işaretleri). Kamera duraklar arasında
 *   ilerlerken hareket hissini bu ızgara verir.
 */
export function Backdrop() {
  return (
    <>
      <Environment resolution={128} frames={1}>
        {/* kubbe: her yönden gelen yumuşak dolgu */}
        <mesh scale={60}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={PALETTE.clayShade} side={BackSide} />
        </mesh>
        {/* üst softbox */}
        <Lightformer form="rect" intensity={3.2} color={PALETTE.surface} position={[0, 9, 2]} rotation-x={Math.PI / 2} scale={[14, 9, 1]} />
        {/* ana ışık (sol ön) ve karşı dolgu (sağ) */}
        <Lightformer form="rect" intensity={2.4} color={PALETTE.surface} position={[-8, 4, 6]} rotation-y={Math.PI / 3} scale={[8, 7, 1]} />
        <Lightformer form="rect" intensity={1.1} color={PALETTE.chrome} position={[9, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 6, 1]} />
        {/* arka kenar ışığı: koyu gövdelerin kenarını zeminden ayırır */}
        <Lightformer form="rect" intensity={1.6} color={PALETTE.surface} position={[0, 3, -10]} scale={[16, 4, 1]} />
        {/* zemin: alttan gelen yansıma parlak yüzeyleri karartmasın */}
        <Lightformer form="rect" intensity={0.9} color={PALETTE.paper} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[30, 30, 1]} />
      </Environment>
      <hemisphereLight args={[PALETTE.surface, PALETTE.clay, 0.85]} />
      <directionalLight position={[-5, 9, 7]} intensity={1.9} color={PALETTE.surface} />
      <directionalLight position={[7, 4, -3]} intensity={0.55} color={PALETTE.chrome} />
      <GridFloor />
    </>
  );
}

function GridFloor() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uColor: { value: PALETTE.ink } },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; varying vec3 vWorld;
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
            float fade = smoothstep(30.0, 4.0, dist);
            float a = (minor * 0.045 + major * 0.09 + cross * 0.36) * fade;
            gl_FragColor = vec4(uColor, a);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, -30]} renderOrder={-2} material={material}>
      <planeGeometry args={[160, 200]} />
    </mesh>
  );
}
