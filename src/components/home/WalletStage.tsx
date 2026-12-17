"use client";

import { useSyncExternalStore } from "react";
import { home } from "@/content/site.config";
import { getServerWallet, getWallet, setWallet, subscribeWallet } from "@/components/three/wallet-store";

const p = home.wallet;
const useWallet = () => useSyncExternalStore(subscribeWallet, getWallet, getServerWallet);

/**
 * Mekân düğmeleri: 3D sahnede öne gelen mekânı seçer. Seçilene dek sahne mekânlar arasında kendiliğinden ilerler.
 * Cümleler aynı yerde üst üste durur (yalnızca seçili olan görünür): mekân değişince satırlar kaymaz.
 */
export function WalletVenues() {
  const { venue } = useWallet();
  return (
    <div className="wallet-venues rv">
      <div role="group" aria-label={p.venuesLabel} className="wallet-tabs">
        {p.venues.map((v, i) => (
          <button key={v.key} type="button" aria-pressed={i === venue} onClick={() => setWallet({ venue: i, manual: true })}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="wallet-venue-text">
        {p.venues.map((v, i) => (
          <p key={v.key} data-on={i === venue ? "" : undefined}>
            {v.text}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Dört adım: sahnede o an oynayan adım yanar */
export function WalletSteps() {
  const { step } = useWallet();
  return (
    <ol className="wallet-steps">
      {p.steps.map((s, i) => (
        <li key={s.title} data-on={i === step ? "" : undefined}>
          <span className="aside-module-num">{String(i + 1).padStart(2, "0")}</span>
          <span>
            <strong>{s.title}</strong>
            {s.text}
          </span>
        </li>
      ))}
    </ol>
  );
}
