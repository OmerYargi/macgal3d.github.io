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
 * Sağ kenarda dikey durak gezgini (masaüstü). Her nokta bir çapa bağlantısıdır: klavyeyle
 * Tab ile gezilebilir, Enter ile o durağa kaydırır. Etkin durak `aria-current` ile bildirilir.
 */
export function StopNav() {
  useEffect(() => startScrollStore(), []);
  const active = useSyncExternalStore(subscribeActive, getActive, () => 0);

  return (
    <nav aria-label="Ana sayfa bölümleri" className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col gap-1">
        {STOP_ORDER.map((key, i) => {
          const on = i === active;
          return (
            <li key={key}>
              <a
                href={`#${IDS[key]}`}
                aria-current={on ? "step" : undefined}
                className="group flex items-center justify-end gap-3 py-1.5"
              >
                <span
                  className={`font-heading text-xs tracking-wide transition-all duration-300 ${
                    on
                      ? "translate-x-0 text-white opacity-100"
                      : "translate-x-1 text-mist opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  }`}
                >
                  {home.stopNames[key]}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-px transition-all duration-300 ${on ? "w-8 bg-cyan" : "w-4 bg-white/35 group-hover:w-6 group-hover:bg-white/70"}`}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
