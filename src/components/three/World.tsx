"use client";

import { Backdrop } from "./parts/Backdrop";
import { DataRail } from "./parts/DataRail";
import { Dust } from "./parts/Dust";
import { Aurora } from "./parts/Aurora";
import { Glyphs } from "./parts/Glyphs";
import { Streaks } from "./parts/Streaks";
import { HeroStop } from "./stops/HeroStop";
import { PaymentStop } from "./stops/PaymentStop";
import { WalletStop } from "./stops/WalletStop";
import { IntegrationStop } from "./stops/IntegrationStop";
import { TelemetryStop } from "./stops/TelemetryStop";
import { StockStop } from "./stops/StockStop";
import { ReportsStop } from "./stops/ReportsStop";
import { PlatformStop } from "./stops/PlatformStop";
import { ApplicationsStop } from "./stops/ApplicationsStop";
import { ContactStop } from "./stops/ContactStop";

/**
 * 3D dünyanın kökü: karanlık sahne + ana veri hattı ("iplik") + toz + arka plan canlılığı (ufuk perdesi,
 * semboller, veri izleri — K24) + durak sahneleri.
 * Her durak ayrı bir bileşendir ve kamera uzaktayken kendini gizler (useStopGroup).
 */
export function World() {
  return (
    <>
      <Backdrop />
      <DataRail />
      <Dust />
      <Aurora />
      <Glyphs />
      <Streaks />
      <HeroStop />
      <PaymentStop />
      <WalletStop />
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
