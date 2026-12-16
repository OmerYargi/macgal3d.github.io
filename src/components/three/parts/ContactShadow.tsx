"use client";

import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { shadowMaterial } from "./shared";

/**
 * Nesnenin altındaki ışık havuzu: karanlık zeminde nesneyi yere bağlar (bkz. shared.ts → shadowMaterial).
 * `size`: [genişlik, derinlik] metre. Yerde yatay durur; `position` nesnenin tabanına göre verilir.
 */
export function ContactShadow({
  size,
  opacity = 0.3,
  position = [0, 0.004, 0],
  ...props
}: { size: readonly [number, number]; opacity?: number } & Omit<ThreeElements["mesh"], "material" | "geometry" | "rotation">) {
  const material = useMemo(() => shadowMaterial(opacity), [opacity]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={position} material={material} renderOrder={-1} {...props}>
      <planeGeometry args={[size[0], size[1]]} />
    </mesh>
  );
}
