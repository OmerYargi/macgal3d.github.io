"use client";

import { useMemo } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { BufferAttribute, CapsuleGeometry, Color, MeshStandardMaterial } from "three";
import { MARK_STROKE, MARK_STROKES, MARK_VIEWBOX } from "@/lib/brand-mark";

/**
 * MOBVEND "M" işaretinin 3D hali: logodaki 4 yuvarlak uçlu çizgi, birebir koordinatlarla
 * 4 kapsüle dönüştürülür. Her kapsülde logodaki renk geçişi köşe renkleriyle (vertex color)
 * korunur; ışıma da aynı renklerle olur.
 *
 * - `width`: işaretin dünya birimindeki genişliği
 * - `getGlow`: 0–1 arası ışıma şiddeti (ör. durak ağırlığı)
 */
export function MMark3D({ width = 6, getGlow, ...props }: { width?: number; getGlow?: () => number } & ThreeElements["group"]) {
  const s = width / MARK_VIEWBOX.width;
  const cx = MARK_VIEWBOX.width / 2;
  const cy = MARK_VIEWBOX.height / 2;
  const radius = (MARK_STROKE / 2) * s;

  const material = useMemo(() => {
    const m = new MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.35,
      roughness: 0.22,
      emissive: new Color("#ffffff"),
      emissiveIntensity: 0.6,
      envMapIntensity: 1.4,
    });
    // Işımayı köşe renkleriyle çarp: logo gradyanında parlasın
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif",
      );
    };
    return m;
  }, []);

  const parts = useMemo(
    () =>
      MARK_STROKES.map((st, i) => {
        const x1 = (st.from[0] - cx) * s;
        const y1 = -(st.from[1] - cy) * s;
        const x2 = (st.to[0] - cx) * s;
        const y2 = -(st.to[1] - cy) * s;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        const geo = new CapsuleGeometry(radius, len, 10, 28);
        // Eksen boyunca renk geçişi (başlangıç ucu → bitiş ucu)
        const pos = geo.attributes.position;
        const colors = new Float32Array(pos.count * 3);
        const a = new Color(st.colors[0]);
        const b = new Color(st.colors[1]);
        const tmp = new Color();
        for (let v = 0; v < pos.count; v++) {
          const t = (pos.getY(v) + len / 2 + radius) / (len + radius * 2);
          tmp.copy(a).lerp(b, t);
          colors[v * 3] = tmp.r;
          colors[v * 3 + 1] = tmp.g;
          colors[v * 3 + 2] = tmp.b;
        }
        geo.setAttribute("color", new BufferAttribute(colors, 3));
        return {
          geo,
          position: [(x1 + x2) / 2, (y1 + y2) / 2, i * radius * 0.32] as [number, number, number],
          rotation: Math.atan2(dy, dx) - Math.PI / 2,
        };
      }),
    [s, cx, cy, radius],
  );

  useFrame(() => {
    if (getGlow) material.emissiveIntensity = 0.35 + getGlow() * 1.25;
  });

  return (
    <group {...props}>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.geo} material={material} position={p.position} rotation-z={p.rotation} />
      ))}
    </group>
  );
}
