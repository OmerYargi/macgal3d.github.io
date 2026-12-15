"use client";

import { useEffect, useSyncExternalStore } from "react";
import { home } from "@/content/site.config";
import { STOP_ORDER } from "@/components/three/stops";
import { getActive, startScrollStore, subscribeActive } from "@/components/three/scroll-store";

/** Durak id'leri — HomeStops ile aynı sırada */
const IDS: Record<(typeof STOP_ORDER)[number], string> = {
  hero: home.hero.id,
  payment: home.payment.id,
  integration: home.integration.id,
  telemetry: home.telemetry.id,
  stock: home.stock.id,
  reports: home.reports.id,
  platform: home.platform.id,
  applications: home.applications.id,
  contact: home.contact.id,
};

/**
 * Sağ kenarda dikey durak gezgini (masaüstü). Her çizgi bir çapa bağlantısıdır: klavyeyle
 * Tab ile gezilebilir, Enter ile o durağa kaydırır. Etkin durak `aria-current` ile bildirilir.
 * Durak adı yalnızca üzerine gelince/odaklanınca görünür (sağ sütundaki metnin üstüne binmesin).
 */
export function StopNav() {
  useEffect(() => startScrollStore(), []);
  const active = useSyncExternalStore(subscribeActive, getActive, () => 0);

  return (
    <nav aria-label="Ana sayfa bölümleri" className="fixed top-1/2 right-0 z-30 hidden -translate-y-1/2 wide:block">
      <ol className="flex flex-col">
        {STOP_ORDER.map((key, i) => {
          const on = i === active;
          return (
            <li key={key}>
              <a
                href={`#${IDS[key]}`}
                aria-current={on ? "step" : undefined}
                className="group relative flex items-center justify-end py-2 pr-4 pl-6"
              >
                <span className="pointer-events-none absolute right-full mr-[-0.75rem] rounded-[4px] bg-ink px-2.5 py-1.5 text-xs leading-none whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {home.stopNames[key]}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-0.5 transition-[width,background-color] duration-300 ${
                    on ? "w-7 bg-primary" : "w-3.5 bg-line-strong group-hover:w-5 group-hover:bg-ink"
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
