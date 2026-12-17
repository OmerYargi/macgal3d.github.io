import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { home, panels, theme, world } from "@/content/site.config";
import { Chapters } from "@/components/home/Chapters";
import { Chrome, HomeFooter, MenuContent } from "@/components/home/Chrome";
import { Cursor } from "@/components/home/Cursor";
import { Loader } from "@/components/home/Loader";
import { Menu, OverlayHost, Panel } from "@/components/home/Overlays";
import { StageController } from "@/components/home/StageController";
import { AboutPanel } from "@/components/home/panels/AboutPanel";
import { ContactPanel } from "@/components/home/panels/ContactPanel";
import { CookiesPanel } from "@/components/home/panels/CookiesPanel";
import { FaqPanel } from "@/components/home/panels/FaqPanel";
import { PrivacyPanel } from "@/components/home/panels/PrivacyPanel";
import { SolutionsPanel } from "@/components/home/panels/SolutionsPanel";
import { WalletPanel } from "@/components/home/panels/WalletPanel";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ExperienceLoader } from "@/components/three/ExperienceLoader";
import { STOP_ORDER } from "@/components/three/stops";

export const metadata: Metadata = {
  title: { absolute: home.metaTitle },
  alternates: { canonical: "/" },
};

/** Ana sayfa koyu "Sinema" paletindedir (tarayıcı çubuğu ve kaydırma çubuğu da koyu) */
export const viewport: Viewport = {
  themeColor: theme.cine.paper,
  colorScheme: "dark",
};

const STOP_NAMES = STOP_ORDER.map((key) => home.stopNames[key]);

/**
 * Kaydırma payları (ekran yüksekliğinin yüzdesi) ve geçiş çerçevesinin güçleri CSS'e buradan geçer:
 * globals.css → .chapter, .cine-bar, .cine-vignette
 */
const TRACK = {
  "--track-span": world.track.span,
  "--track-last": world.track.last,
  "--transit-bars": world.transit.bars,
  "--transit-vignette": Math.min(1.4, world.transit.vignette),
} as CSSProperties;

/**
 * Ana sayfa = sitenin tamamı (Blog hariç). Bkz. docs/DECISIONS.md → K22.
 *
 * Katmanlar (alttan üste):
 *   1. <ExperienceLoader/>  sabit 3D tuval — kaydırdıkça kamera 10 durak boyunca ilerler
 *   2. .cine-fx             okunabilirlik perdeleri (alt/üst karartma, köşe karartması, gren) ve geçiş
 *                           çerçevesi: kamera duraklar arasındayken giren sinema şeritleri + kenar karartması (K25)
 *   3. <Chapters/>          metin sahnesi: sunucuda render edilen gerçek HTML, ekranda sabit durur
 *   4. <Chrome/>            logo, sayaç, sayfa bağlantıları, sağ kenardaki ilerleme çizgisi
 *   5. <Panel/> ×7, <Menu/> Çözümler · Personel Kart · Hakkımızda · SSS · İletişim · hukuki metinler (tam ekran katmanlar;
 *                           JS yokken bölümlerin ardından düz metin olarak okunur)
 *   6. <HomeFooter/>        yolculuk bitince sahnenin üstüne perde gibi çıkar
 *
 * `.cine` kökü koyu paleti etkinleştirir (app/layout.tsx → cineCss).
 * WebGL yoksa sayfa "akış" düzenine geçer: aynı içerik alt alta, düz zeminde okunur.
 */
export default function HomePage() {
  const ui = home.ui;
  return (
    <div className="cine" data-shown="0" style={TRACK}>
      <ExperienceLoader />
      <div aria-hidden="true" className="cine-fx">
        <span className="cine-vignette" data-transit-vignette="" />
        <span className="cine-bar cine-bar-top" data-transit-bar="" />
        <span className="cine-bar cine-bar-bottom" data-transit-bar="" />
      </div>

      <Chrome />
      <main id="main" data-inert-on-overlay="">
        <Chapters />
      </main>

      <Panel id={panels.solutions.id} label={panels.solutions.label} closeLabel={ui.close}>
        <SolutionsPanel />
      </Panel>
      <Panel id={panels.wallet.id} label={panels.wallet.label} closeLabel={ui.close}>
        <WalletPanel />
      </Panel>
      <Panel id={panels.about.id} label={panels.about.label} closeLabel={ui.close}>
        <AboutPanel />
      </Panel>
      <Panel id={panels.faq.id} label={panels.faq.label} closeLabel={ui.close}>
        <FaqPanel />
      </Panel>
      <Panel id={panels.contact.id} label={panels.contact.label} closeLabel={ui.close}>
        <ContactPanel />
      </Panel>
      <Panel id={panels.privacy.id} label={panels.privacy.label} closeLabel={ui.close}>
        <PrivacyPanel />
      </Panel>
      <Panel id={panels.cookies.id} label={panels.cookies.label} closeLabel={ui.close}>
        <CookiesPanel />
      </Panel>
      <Menu label={ui.menu} closeLabel={ui.close}>
        <MenuContent />
      </Menu>
      <HomeFooter />

      <OverlayHost />
      <StageController names={STOP_NAMES} />
      <Loader />
      <Cursor />
      <CookieConsent />
    </div>
  );
}
