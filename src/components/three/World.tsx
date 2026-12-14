"use client";

import { Backdrop } from "./parts/Backdrop";
import { DataRail } from "./parts/DataRail";
import { HeroStop } from "./stops/HeroStop";
import { PaymentStop } from "./stops/PaymentStop";
import { IntegrationStop } from "./stops/IntegrationStop";
import { TelemetryStop } from "./stops/TelemetryStop";
import { StockStop } from "./stops/StockStop";
import { ReportsStop } from "./stops/ReportsStop";
import { PlatformStop } from "./stops/PlatformStop";
import { ApplicationsStop } from "./stops/ApplicationsStop";
import { ContactStop } from "./stops/ContactStop";

/**
 * 3D dünyanın kökü: ortak zemin + ana veri hattı + durak sahneleri.
 * Her durak ayrı bir bileşendir ve kamera uzaktayken kendini gizler (useStopGroup).
 */
export function World() {
  return (
    <>
      <Backdrop />
      <DataRail />
      <HeroStop />
      <PaymentStop />
      <IntegrationStop />
      <TelemetryStop />
      <StockStop />
      <ReportsStop />
      <PlatformStop />
      <ApplicationsStop />
      <ContactStop />
    </>
  );
}
