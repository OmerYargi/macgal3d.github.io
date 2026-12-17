import type { StopKey } from "@/content/site.config";

/**
 * Durakların kaydırma sırası. HTML bölümleri (components/home) ve 3D sahneler bu sırayı kullanır.
 * Yeni durak eklemek için: site.config.ts'e metin + kamera, buraya anahtar, stops/ altına sahne.
 */
export const STOP_ORDER: readonly StopKey[] = [
  "hero",
  "payment",
  "wallet",
  "integration",
  "telemetry",
  "stock",
  "reports",
  "platform",
  "applications",
  "contact",
] as const;

export const stopIndex = (key: StopKey) => STOP_ORDER.indexOf(key);

/**
 * Bir durağın "varlık" ağırlığı: kamera tam o duraktayken 1, bir durak uzaktayken 0.
 * `progress` sürekli durak indeksidir (ör. 2.4 = entegrasyon ile telemetri arası).
 */
export function stopWeight(progress: number, index: number, range = 1) {
  const d = Math.abs(progress - index) / range;
  if (d >= 1) return 0;
  // yumuşak (smoothstep) düşüş
  const x = 1 - d;
  return x * x * (3 - 2 * x);
}

/** Durak kameradan çok uzaktaysa çizilmesine gerek yok (draw call tasarrufu). */
export const isStopNear = (progress: number, index: number, range = 1.6) => Math.abs(progress - index) < range;
