"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, InstancedMesh, Object3D, SphereGeometry, TubeGeometry, Vector3 } from "three";
import type { Vec3 } from "@/content/site.config";
import { useQuality } from "../quality";
import { HEX } from "../palette";
import { flatMaterial } from "./shared";

/**
 * Veri hattı: noktalardan geçen ince bir çizgi (tüp) ve üzerinde akan veri paketleri.
 * Aydınlık sahnede vurgu rengiyle, düz (ışımasız) çizilir: teknik çizimdeki bir bağlantı hattı gibi.
 * Paket konumları önceden örneklenmiş bir tablodan okunur (her karede eğri hesabı yapılmaz).
 *
 * - `getIntensity`: (isteğe bağlı) 0–1; hattın o anki görünürlüğü (ör. durak ağırlığı)
 */
export function FlowLine({
  points,
  radius = 0.012,
  color = HEX.primary,
  packetColor = HEX.primary,
  packets = 12,
  packetSize = 0.03,
  speed = 0.08,
  tubeOpacity = 0.35,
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
  getIntensity?: () => number;
}) {
  const { reduced } = useQuality();
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal"), [points]);
  const tube = useMemo(() => new TubeGeometry(curve, Math.max(32, points.length * 24), radius, 6, false), [curve, points.length, radius]);
  const tubeMat = useMemo(() => flatMaterial(color, tubeOpacity), [color, tubeOpacity]);
  const packetGeo = useMemo(() => new SphereGeometry(packetSize, 10, 8), [packetSize]);
  const packetMat = useMemo(() => flatMaterial(packetColor), [packetColor]);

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
    if (!reduced) tRef.current += delta * speed;
    place(tRef.current, k);
  });

  return (
    <group>
      <mesh geometry={tube} material={tubeMat} />
      <instancedMesh ref={ref} args={[packetGeo, packetMat, packets]} frustumCulled={false} />
    </group>
  );
}
