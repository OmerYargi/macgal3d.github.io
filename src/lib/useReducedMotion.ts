"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * "Hareketi azalt" tercihi. Sunucuda ve hidrasyonda `true` döner (otomatik ilerleme gibi
 * hareketler yalnızca istemcide, tercih okunduktan sonra başlar).
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
}
