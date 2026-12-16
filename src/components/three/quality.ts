"use client";

import { createContext, useContext } from "react";

/**
 * Cihaz kalite seviyesi.
 * - high: masaüstü / güçlü cihaz → ışıma (bloom), ufuk perdesi, daha fazla nokta, paket, toz, sembol ve iz, DPR ≤ 1.5
 * - low : telefon / zayıf cihaz / veri tasarrufu → ışıma yok, az nokta ve paket, DPR ≤ 1.25
 * Seviye bekçisi (Experience.tsx → TierMonitor) kare hızı kalıcı olarak düşükse çalışma anında "low"a geçirir;
 * düşürmek kare hızını en az %20 artırmıyorsa "high"a geri döner (yavaşlığın nedeni sahne değildir).
 */
export type Tier = "high" | "low";

export function detectTier(): Tier {
  if (typeof window === "undefined") return "low";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 820;
  if (nav.connection?.saveData) return "low";
  if (coarse && small) return "low";
  if ((nav.hardwareConcurrency ?? 8) <= 4) return "low";
  if ((nav.deviceMemory ?? 8) <= 4) return "low";
  return "high";
}

/** Seviyeye göre sayılar — tek yerden ayarlanır */
export const BUDGET = {
  high: { fleet: 460, packets: 70, dust: 1100, glyphs: 54, streaks: 22, dpr: [1, 1.5] as [number, number] },
  low: { fleet: 180, packets: 28, dust: 360, glyphs: 27, streaks: 10, dpr: [1, 1.25] as [number, number] },
} as const;

export type QualityState = { tier: Tier; reduced: boolean; portrait: boolean };

export const QualityContext = createContext<QualityState>({ tier: "low", reduced: false, portrait: false });
export const useQuality = () => useContext(QualityContext);
