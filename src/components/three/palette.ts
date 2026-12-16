import { Color } from "three";
import { theme } from "@/content/site.config";

/**
 * 3D sahnenin renkleri. Tek kaynak: site.config.ts → theme.scene (arayüz paletlerinden bağımsızdır:
 * sahnede "ink" koyu gövde rengidir, karanlık zemindeki ince çizgiler için "line" kullanılır).
 */
const s = theme.scene;
export const PALETTE = {
  void: new Color(s.void),
  ink: new Color(s.ink),
  surface: new Color(s.surface),
  line: new Color(s.line),
  primary: new Color(s.primary),
  primaryDark: new Color(s.primaryDark),
  primaryOnDark: new Color(s.primaryOnDark),
  alert: new Color(s.alert),
  success: new Color(s.success),
  warn: new Color(s.warn),
  /** Işıklar */
  key: new Color(s.key),
  rim: new Color(s.rim),
  sky: new Color(s.sky),
  pool: new Color(s.pool),
  dome: new Color(s.dome),
  /** Ana otomat gövdesi (mat grafit) ve iç paneli */
  graphite: new Color(s.graphite),
  graphiteInset: new Color(s.graphiteInset),
  /** "Kil" maketler: tek ton koyu gövde ve onun gölge tonu */
  clay: new Color(s.clay),
  clayShade: new Color(s.clayShade),
  steel: new Color(s.steel),
  chrome: new Color(s.chrome),
} as const;

/** Tuval (2D canvas) çizimleri için onaltılık değerler */
export const HEX = s;
