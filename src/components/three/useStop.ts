"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { scrollState } from "./scroll-store";
import { isStopNear, stopWeight } from "./stops";

/**
 * Durak sahnesi yardımcıları.
 * `useStopGroup(index)` döndürdüğü grup, kamera o durağa yakın değilken gizlenir (çizilmez).
 */
export function useStopGroup(index: number, range = 1.6) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = isStopNear(scrollState.progress, index, range);
  });
  return ref;
}

/** Kameranın bu durağa ne kadar "geldiği" (0–1). useFrame içinde çağrılmalıdır. */
export const weightOf = (index: number, range = 1) => stopWeight(scrollState.progress, index, range);
