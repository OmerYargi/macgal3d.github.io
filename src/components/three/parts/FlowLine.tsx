"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CatmullRomCurve3, InstancedMesh, Object3D, SphereGeometry, TubeGeometry, Vector3 } from "three";
import type { Vec3 } from "@/content/site.config";
import { useQuality } from "../quality";
import { HEX } from "../palette";
import { flatMaterial } from "./shared";

/**
 * Veri hattı: noktalardan geçen ince bir ışık çizgisi (tüp) ve üzerinde akan veri paketleri.
 * Karanlık sahnede çizgi ışır: rengi HDR aralığına taşınır (`boost`), ışıma açıkken yumuşakça taşar.
 * Paket konumları önceden örneklenmiş bir tablodan okunur (her karede eğri hesabı yapılmaz).
 *
 * - `getIntensity`: (isteğe bağlı) 0–1; hattın o anki görünürlüğü (ör. durak ağırlığı)
 * - `halo`: çizginin çevresine geniş, çok soluk ikinci bir tüp ekler (ışıma kapalıyken de "ışık" okunur)
 */
export function FlowLine({
  points,
  radius = 0.012,
  color = HEX.primary,
  packetColor = HEX.primaryOnDark,
  packets = 12,
  packetSize = 0.03,
  speed = 0.08,
  tubeOpacity = 0.35,
  boost = 1.8,
  halo = false,
  getIntensity,
}: {
  points: readonly Vec3[];
  radius?: number;
  color?: string;
  packetColor?: string;
  packets?: number;
  packetSize?: number;
  speed?: number;
  tubeOpacity?: number;
  boost?: number;
  halo?: boolean;
  getIntensity?: () => number;
}) {
  const { reduced } = useQuality();
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal"), [points]);
  const segments = Math.max(32, points.length * 24);
  const tube = useMemo(() => new TubeGeometry(curve, segments, radius, 6, false), [curve, segments, radius]);
  const tubeMat = useMemo(() => flatMaterial(color, tubeOpacity, boost), [color, tubeOpacity, boost]);
  const haloGeo = useMemo(() => (halo ? new TubeGeometry(curve, segments, radius * 6, 8, false) : null), [halo, curve, segments, radius]);
  const haloMat = useMemo(() => {
    const m = flatMaterial(color, 0.07);
    m.blending = AdditiveBlending;
    return m;
  }, [color]);
  const packetGeo = useMemo(() => new SphereGeometry(packetSize, 10, 8), [packetSize]);
  const packetMat = useMemo(() => flatMaterial(packetColor, 1, boost * 1.5), [packetColor, boost]);

  // Eğri boyunca eşit aralıklı 512 örnek (yay uzunluğuna göre)
  const lut = useMemo(() => curve.getSpacedPoints(511), [curve]);
  const offsets = useMemo(() => Array.from({ length: packets }, (_, i) => i / packets), [packets]);
  const ref = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const tRef = useRef(0);

  const place = (time: number, intensity: number) => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < packets; i++) {
      const u = (offsets[i] + time) % 1;
      const f = u * (lut.length - 1);
      const a = lut[Math.floor(f)];
      const b = lut[Math.min(lut.length - 1, Math.floor(f) + 1)];
      dummy.position.lerpVectors(a, b, f % 1);
      // uçlarda küçülerek kaybolur
      const edge = Math.min(1, u * 8, (1 - u) * 8);
      dummy.scale.setScalar(Math.max(0.0001, edge * intensity));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  // İlk kareden önce paketleri yerleştir (aksi halde bir kare boyunca orijinde görünürler)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => place(0, 1), [lut, offsets]);

  useFrame((_, delta) => {
    const k = getIntensity ? getIntensity() : 1;
    tubeMat.opacity = tubeOpacity * (0.25 + 0.75 * k);
    haloMat.opacity = 0.07 * (0.25 + 0.75 * k);
    if (!reduced) tRef.current += delta * speed;
    place(tRef.current, k);
  });

  return (
    <group>
      <mesh geometry={tube} material={tubeMat} />
      {haloGeo && <mesh geometry={haloGeo} material={haloMat} />}
      <instancedMesh ref={ref} args={[packetGeo, packetMat, packets]} frustumCulled={false} />
    </group>
  );
}
