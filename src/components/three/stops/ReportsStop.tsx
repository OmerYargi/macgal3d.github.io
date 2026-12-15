"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { BoxGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { flatMaterial } from "../parts/shared";
import { HEX, PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("reports");

/**
 * Saatlik satış dağılımının BİÇİMİ (00:00–23:00). MOBVEND panelindeki "Saatlik Satış Dağılımı"
 * grafiğinin göreli şekli kullanıldı; değerler normalize edilmiştir ve ekranda rakam gösterilmez.
 */
const HOURLY = [3, 2.5, 1.2, 1.2, 0.3, 0.5, 0.5, 1.4, 5, 6.5, 7.3, 10, 7.8, 8.3, 7.3, 6.2, 2, 1.7, 2.5, 4.2, 3, 3.9, 5.7, 1.5];
const MAX_H = 2.1;
const SPACING = 0.2;
const BAR = 0.12;

/** Halka grafik dilimleri (oran, renk) — temsilî: başarılı / iade / hatalı */
const DONUT = [
  { share: 0.86, color: PALETTE.primary },
  { share: 0.09, color: PALETTE.ink },
  { share: 0.05, color: PALETTE.alert },
] as const;
/** Her dilimin başlangıç açısı (önceki dilimlerin toplamı) */
const DONUT_START = DONUT.map((_, i) => DONUT.slice(0, i).reduce((a, d) => a + d.share * Math.PI * 2, 0));

/**
 * Durak 5 — Raporlama: beyaz bir pano önünde 24 çubuklu 3D saatlik dağılım grafiği tabandan sırayla
 * yükselir; çubuk tepelerinden mürekkep rengi bir eğilim çizgisi geçer. Yanda dönen halka grafik.
 * Tümü temsilîdir (HTML'de belirtilir).
 */
export function ReportsStop() {
  const group = useStopGroup(I, 1.4);
  const face = useRef<Group>(null);
  const donut = useRef<Group>(null);
  const { reduced } = useQuality();
  const anchor = world.anchors.chart;
  const cam = world.cameras.reports.position;

  const bars = useRef<InstancedMesh>(null);
  const caps = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const geo = useMemo(() => ({ bar: new BoxGeometry(BAR, 1, BAR), cap: new BoxGeometry(BAR, 0.02, BAR) }), []);
  const mats = useMemo(
    () => ({
      bar: new MeshStandardMaterial({ metalness: 0, roughness: 0.55, envMapIntensity: 0.7 }),
      cap: flatMaterial(PALETTE.ink),
      // pano: zeminden bir kademe koyu, düz renk (aydınlık zeminde biçimi kenarı değil tonu okutur)
      panel: flatMaterial(PALETTE.clay),
      base: new MeshStandardMaterial({ color: PALETTE.surface, metalness: 0, roughness: 0.85, envMapIntensity: 0.6 }),
      edge: flatMaterial(PALETTE.ink, 0.2),
      donut: DONUT.map((d) => flatMaterial(d.color)),
    }),
    [],
  );

  const max = Math.max(...HOURLY);
  const xs = HOURLY.map((_, i) => (i - (HOURLY.length - 1) / 2) * SPACING);

  // Çubuk renkleri yüksekliğe göre açık maviden vurgu mavisine (yoğun saatler daha doygun)
  useLayoutEffect(() => {
    const c = new Color();
    HOURLY.forEach((v, i) => {
      const k = v / max;
      c.copy(PALETTE.primaryOnDark).lerp(PALETTE.primary, Math.min(1, k * 1.25));
      bars.current?.setColorAt(i, c);
    });
    if (bars.current?.instanceColor) bars.current.instanceColor.needsUpdate = true;
    face.current?.lookAt(cam[0], anchor[1], cam[2]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const w = weightOf(I, 1.2);
    HOURLY.forEach((v, i) => {
      const local = Math.min(1, Math.max(0, w * 1.5 - (i / HOURLY.length) * 0.5));
      const e = 1 - Math.pow(1 - local, 3);
      const h = Math.max(0.0001, (v / max) * MAX_H * e);
      dummy.position.set(xs[i], h / 2, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      bars.current?.setMatrixAt(i, dummy.matrix);
      dummy.position.set(xs[i], h + 0.01, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      caps.current?.setMatrixAt(i, dummy.matrix);
    });
    if (bars.current) bars.current.instanceMatrix.needsUpdate = true;
    if (caps.current) caps.current.instanceMatrix.needsUpdate = true;
    if (donut.current) {
      // halka grafik önceki duraktan bakınca kadraj kenarında yarım görünmesin: yaklaştıkça büyür
      const dw = weightOf(I, 1);
      donut.current.scale.setScalar(Math.max(0.001, dw * dw * (3 - 2 * dw)));
      if (!reduced) donut.current.rotation.z -= delta * 0.25;
    }
  });

  // Çubuk tepelerinden geçen eğri (dünya koordinatında, ızgaranın yönüne göre hesaplanır)
  const curve = useMemo(() => {
    const dir = Math.atan2(cam[0] - anchor[0], cam[2] - anchor[2]);
    const cos = Math.cos(dir);
    const sin = Math.sin(dir);
    return HOURLY.filter((_, i) => i % 2 === 0 || i === HOURLY.length - 1).map((v, j, arr) => {
      const i = j === arr.length - 1 ? HOURLY.length - 1 : j * 2;
      const x = xs[i];
      const y = (HOURLY[i] / max) * MAX_H + 0.22;
      // yerel (x, y, 0.25) → dünya
      return [anchor[0] + x * cos + 0.25 * sin, anchor[1] + y, anchor[2] - x * sin + 0.25 * cos] as Vec3;
    });
  }, [anchor, cam, max, xs]);

  const width = HOURLY.length * SPACING + 0.6;
  const intensity = () => weightOf(I, 1.1);

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        <group ref={face}>
          <instancedMesh ref={bars} args={[geo.bar, mats.bar, HOURLY.length]} />
          <instancedMesh ref={caps} args={[geo.cap, mats.cap, HOURLY.length]} />
          {/* taban plakası ve arkadaki beyaz pano */}
          <RoundedBox args={[width, 0.05, 0.6]} radius={0.02} position={[0, -0.03, 0]} material={mats.base} />
          <RoundedBox args={[width + 0.3, 2.9, 0.03]} radius={0.015} position={[0, 1.32, -0.6]} material={mats.panel} />
          {/* panodaki yatay kılavuz çizgileri (eksen değeri yok; yalnızca ölçek hissi) */}
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <mesh key={k} position={[0, k * MAX_H, -0.582]} material={mats.edge}>
              <boxGeometry args={[width - 0.2, 0.005, 0.002]} />
            </mesh>
          ))}
          <ContactShadow size={[width * 1.35, 2.6]} opacity={0.24} position={[0, -anchor[1] + 0.004, -0.15]} />
          {/* halka grafik: gece saatlerinin (alçak çubuklar) üstündeki boşlukta */}
          <group position={[-width / 2 + 1.05, 1.95, -0.3]}>
            <group ref={donut}>
              {DONUT.map((d, i) => (
                <mesh key={i} rotation-z={DONUT_START[i]} material={mats.donut[i]}>
                  <torusGeometry args={[0.46, 0.06, 12, 64, d.share * Math.PI * 2 - 0.06]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
      <FlowLine points={curve} radius={0.009} packets={4} packetSize={0.032} speed={0.12} color={HEX.ink} packetColor={HEX.ink} tubeOpacity={0.9} getIntensity={intensity} />
    </group>
  );
}
