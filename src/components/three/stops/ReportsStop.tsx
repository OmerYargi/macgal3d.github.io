"use client";

import { world } from "@/content/site.config";
import { ModelBoundary } from "../parts/ModelMachine";
import { ModelCharts } from "../parts/ModelCharts";
import { SimpleChart } from "../parts/SimpleChart";
import { stopIndex } from "../stops";
import { useStopGroup } from "../useStop";

const I = stopIndex("reports");

/**
 * Durak 6 — Raporlama: aynı kaidede üç grafik (parts/ModelCharts, K31): üç sıra çubuk (tarih), disk sütunları (cihaz)
 * ve üç halkalı gösterge (ödeme yöntemi). Model dosyası yoksa ya da yüklenemezse tek sıralı grafiğe (parts/SimpleChart) düşülür.
 */
export function ReportsStop() {
  const group = useStopGroup(I, 1.4);
  return (
    <group ref={group}>
      {world.models.charts ? (
        <ModelBoundary fallback={<SimpleChart />}>
          <ModelCharts url={world.models.charts} />
        </ModelBoundary>
      ) : (
        <SimpleChart />
      )}
    </group>
  );
}
