"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, LineBasicMaterial, MeshStandardMaterial, ShaderMaterial, Vector3 } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { FlowLine } from "../parts/FlowLine";
import { flatMaterial, seeded } from "../parts/shared";
import { PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { BUDGET, useQuality } from "../quality";

const I = stopIndex("telemetry");
const CLUSTERS = 7; // lokasyonlar
const RING = 4.2; // lokasyonların merkeze uzaklığı
const ALERT_RATE = 0.025; // arıza bildiren cihaz oranı (görsel)

/**
 * Durak 3 — Telemetri: sahadaki filo bir ağ şeması olarak görünür.
 * - Her nokta bir cihaz; 7 küme = 7 lokasyon. Küçük bir kısmı kırmızı yanıp söner (anlık arıza tespiti).
 * - Kümeler merkezdeki platform çekirdeğine veri hattıyla bağlıdır; paketler merkeze akar.
 * Noktalar tek draw call'dur; nabız ve yanıp sönme gölgelendiricide hesaplanır. Karanlık zeminde
 * noktalar yumuşak kenarlı ışık taneleridir (toplamsal karışım): gece gökyüzünden bakılan bir filo.
 */
export function TelemetryStop() {
  const group = useStopGroup(I, 1.4);
  const spin = useRef<Group>(null);
  const { tier, reduced } = useQuality();
  const count = BUDGET[tier].fleet;
  const center = world.anchors.fleet;

  const data = useMemo(() => {
    const rnd = seeded(3);
    const clusters: Vector3[] = [];
    for (let c = 0; c < CLUSTERS; c++) {
      const a = (c / CLUSTERS) * Math.PI * 2 + 0.3;
      clusters.push(new Vector3(Math.cos(a) * RING, (rnd() - 0.5) * 1.6, Math.sin(a) * RING * 0.75));
    }
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const alert = new Float32Array(count);
    const linePos = new Float32Array(count * 6);
    const tmp = new Vector3();
    for (let i = 0; i < count; i++) {
      const c = clusters[i % CLUSTERS];
      // küme etrafında yoğun, kenarlara doğru seyrek dağılım
      const r = Math.pow(rnd(), 0.7) * 1.15;
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      tmp.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)).add(c);
      tmp.toArray(pos, i * 3);
      const isAlert = rnd() < ALERT_RATE;
      alert[i] = isAlert ? 1 : 0;
      const k = rnd();
      const color = isAlert ? PALETTE.alert : k < 0.28 ? PALETTE.line : PALETTE.primaryOnDark;
      color.toArray(col, i * 3);
      phase[i] = rnd() * Math.PI * 2;
      // cihaz → lokasyon merkezi çizgisi
      tmp.toArray(linePos, i * 6);
      c.toArray(linePos, i * 6 + 3);
    }
    const points = new BufferGeometry();
    points.setAttribute("position", new BufferAttribute(pos, 3));
    points.setAttribute("color", new BufferAttribute(col, 3));
    points.setAttribute("aPhase", new BufferAttribute(phase, 1));
    points.setAttribute("aAlert", new BufferAttribute(alert, 1));
    const lines = new BufferGeometry();
    lines.setAttribute("position", new BufferAttribute(linePos, 3));
    return { clusters, points, lines };
  }, [count]);

  const pointMat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexColors: true,
        uniforms: { uTime: { value: 0 }, uFade: { value: 1 }, uPixel: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float aPhase; attribute float aAlert;
          uniform float uTime; uniform float uPixel; varying vec3 vColor; varying float vA;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            float pulse = 0.86 + 0.14 * sin(uTime * 1.6 + aPhase);
            float blink = aAlert > 0.5 ? 0.45 + 0.55 * step(0.0, sin(uTime * 6.0 + aPhase)) : 1.0;
            gl_PointSize = (aAlert > 0.5 ? 13.0 : 7.5) * pulse * uPixel * (12.0 / -mv.z);
            vA = blink;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uFade; varying vec3 vColor; varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.08, d);
            a = a * a * vA * uFade;
            if (a < 0.01) discard;
            gl_FragColor = vec4(vColor * 1.6, a);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const lineMat = useMemo(() => new LineBasicMaterial({ color: PALETTE.line, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false }), []);
  const core = useMemo(() => new MeshStandardMaterial({ color: PALETTE.graphiteInset, metalness: 0.7, roughness: 0.28, envMapIntensity: 1.4, flatShading: true }), []);
  const hubMat = useMemo(() => flatMaterial(PALETTE.surface, 1, 1.6), []);
  const ringMat = useMemo(() => flatMaterial(PALETTE.primary, 1, 2.4), []);

  // lokasyon → çekirdek hatları (dünya koordinatında, kümelerin merkez etrafındaki dönüşünü yansıtmaz;
  // bu yüzden dönüş yalnızca cihaz bulutuna uygulanır)
  const feeds = useMemo(
    () =>
      data.clusters.map((c) => {
        const start: Vec3 = [center[0] + c.x, center[1] + c.y, center[2] + c.z];
        const mid: Vec3 = [center[0] + c.x * 0.45, center[1] + c.y * 0.5 + 0.8, center[2] + c.z * 0.45];
        return [start, mid, [...center] as Vec3];
      }),
    [data.clusters, center],
  );

  useFrame((s) => {
    const w = weightOf(I, 1.2);
    pointMat.uniforms.uFade.value = w;
    pointMat.uniforms.uPixel.value = s.gl.getPixelRatio();
    lineMat.opacity = 0.12 * w;
    if (!reduced) pointMat.uniforms.uTime.value = s.clock.elapsedTime;
    if (spin.current && !reduced) spin.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.08) * 0.12;
  });

  const intensity = () => weightOf(I, 1.2);

  return (
    <group ref={group}>
      <group position={[...center]}>
        <group ref={spin}>
          <points geometry={data.points} material={pointMat} frustumCulled={false} />
          <lineSegments geometry={data.lines} material={lineMat} frustumCulled={false} />
        </group>
        {/* Lokasyon düğümleri (veri hatlarının başladığı noktalar) */}
        {data.clusters.map((c, i) => (
          <mesh key={i} position={c} material={hubMat}>
            <sphereGeometry args={[0.075, 16, 12]} />
          </mesh>
        ))}
        {/* Platform çekirdeği */}
        <mesh material={core}>
          <icosahedronGeometry args={[0.34, 1]} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]} material={ringMat}>
          <torusGeometry args={[0.7, 0.007, 8, 96]} />
        </mesh>
        <mesh rotation={[Math.PI / 1.8, 0.5, 0]} material={ringMat}>
          <torusGeometry args={[0.95, 0.005, 8, 96]} />
        </mesh>
      </group>
      {feeds.map((pts, i) => (
        <FlowLine key={i} points={pts} radius={0.006} packets={2} packetSize={0.035} speed={0.3 + (i % 3) * 0.05} tubeOpacity={0.5} getIntensity={intensity} />
      ))}
    </group>
  );
}
