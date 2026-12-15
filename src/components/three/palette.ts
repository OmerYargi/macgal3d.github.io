import { Color } from "three";
import { theme } from "@/content/site.config";

/** site.config.ts renklerinin 3D karşılıkları (tek kaynak: theme.colors + theme.scene). */
const c = theme.colors;
const s = theme.scene;
export const PALETTE = {
  paper: new Color(c.paper),
  surface: new Color(c.surface),
  ink: new Color(c.ink),
  ink2: new Color(c.ink2),
  primary: new Color(c.primary),
  primarySoft: new Color(c.primarySoft),
  primaryOnDark: new Color(c.primaryOnDark),
  alert: new Color(c.alert),
  success: new Color(c.success),
  warn: new Color(c.warn),
  /** Ana otomat gövdesi (mat grafit) ve iç paneli */
  graphite: new Color(s.graphite),
  graphiteInset: new Color(s.graphiteInset),
  /** "Kil" maketler: tek ton açık gövde ve onun gölge tonu */
  clay: new Color(s.clay),
  clayShade: new Color(s.clayShade),
  steel: new Color(s.steel),
  chrome: new Color(s.chrome),
} as const;

/** Tuval (2D canvas) çizimleri için onaltılık değerler */
export const HEX = { ...c, ...s } as const;
