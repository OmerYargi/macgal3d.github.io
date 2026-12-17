"use client";

import { world } from "@/content/site.config";
import { ModelBoundary } from "../parts/ModelMachine";
import { ModelFleet } from "../parts/ModelFleet";
import { SimpleFleet } from "../parts/SimpleFleet";
import { stopIndex } from "../stops";
import { useStopGroup } from "../useStop";

const I = stopIndex("telemetry");

/**
 * Durak 4 — Telemetri: sahadaki filo, merkezdeki platform çekirdeğine bağlı yedi lokasyon olarak görünür
 * (parts/ModelFleet, K30). Bir cihaz arıza verince lokasyonu kırmızıya döner, uzaktan müdahaleyle düzelir.
 * Model dosyası yoksa ya da yüklenemezse kodla çizilen ağ şemasına (parts/SimpleFleet) düşülür.
 */
export function TelemetryStop() {
  const group = useStopGroup(I, 1.4);
  return (
    <group ref={group}>
      {world.models.fleet ? (
        <ModelBoundary fallback={<SimpleFleet />}>
          <ModelFleet url={world.models.fleet} />
        </ModelBoundary>
      ) : (
        <SimpleFleet />
      )}
    </group>
  );
}
