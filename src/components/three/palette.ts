import { Color } from "three";
import { theme } from "@/content/site.config";

/** site.config.ts renklerinin 3D karşılıkları (tek kaynak). */
const c = theme.colors;
export const PALETTE = {
  cyan: new Color(c.cyan),
  sky: new Color(c.sky),
  blue: new Color(c.blue),
  accent: new Color(c.accent),
  alert: new Color(c.alert),
  night: new Color(c.night),
  night2: new Color(c.night2),
  navy: new Color(c.navy),
  mist: new Color(c.mist),
  white: new Color("#ffffff"),
  success: new Color("#2ee59d"),
  /** Otomat gövdeleri için koyu grafit-lacivert */
  body: new Color("#1f2b47"),
  bodyLight: new Color("#34446b"),
} as const;

export const HEX = c;
