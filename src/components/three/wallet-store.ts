"use client";

/**
 * Personel Kart durağının küçük durumu (K32). 3D sahne ile metin katmanı arasındaki tek köprü:
 *  - `venue`: öndeki mekân (home.wallet.venues sırası). Sahne kendiliğinden ilerletir; ziyaretçi düğmeyle seçer.
 *  - `step` : sahnede o an oynayan adım (home.wallet.steps sırası); sahne yoksa ya da hareketsizse −1.
 *  - `manual`: ziyaretçi bir mekân seçti → kendiliğinden ilerleme durur, o mekân önde kalır.
 */
export type WalletState = { venue: number; step: number; manual: boolean };

const INITIAL: WalletState = { venue: 0, step: -1, manual: false };
let state = INITIAL;
const listeners = new Set<() => void>();

export const getWallet = () => state;
export const getServerWallet = () => INITIAL;
export function setWallet(next: Partial<WalletState>) {
  const merged = { ...state, ...next };
  if (merged.venue === state.venue && merged.step === state.step && merged.manual === state.manual) return;
  state = merged;
  listeners.forEach((l) => l());
}
export function subscribeWallet(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
