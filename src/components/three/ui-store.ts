"use client";

/**
 * Ana sayfanın küçük arayüz durumu (React dışı, abone olunabilir):
 *  - `overlay`: açık panelin ya da menünün kimliği (yoksa null). Açıkken 3D sahne çizimi durur.
 *  - `load`: yükleme ilerlemesi (0–1). Yükleme ekranı bunu gösterir.
 */
let overlay: string | null = null;
let load = 0;
const overlayListeners = new Set<() => void>();
const loadListeners = new Set<() => void>();

export const getOverlay = () => overlay;
export function setOverlay(id: string | null) {
  if (overlay === id) return;
  overlay = id;
  overlayListeners.forEach((l) => l());
}
export function subscribeOverlay(cb: () => void) {
  overlayListeners.add(cb);
  return () => {
    overlayListeners.delete(cb);
  };
}

export const getLoad = () => load;
/** İlerleme yalnızca ileri gider. */
export function setLoad(v: number) {
  const next = Math.min(1, Math.max(load, v));
  if (next === load) return;
  load = next;
  loadListeners.forEach((l) => l());
}
export function subscribeLoad(cb: () => void) {
  loadListeners.add(cb);
  return () => {
    loadListeners.delete(cb);
  };
}

/** Ana sayfadan ayrılınca (istemci tarafı geçiş): bir sonraki girişte yükleme baştan sayılır. */
export function resetUi() {
  overlay = null;
  load = 0;
  overlayListeners.forEach((l) => l());
  loadListeners.forEach((l) => l());
}

/** Sahne (ya da yedeği) hazır: yükleme ekranı kalkar, giriş metni içeri girer. */
export function markReady() {
  setLoad(1);
  document.documentElement.dataset.scene = "ready";
}
