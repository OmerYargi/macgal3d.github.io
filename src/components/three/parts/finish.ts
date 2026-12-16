import type { Color } from "three";
import { PALETTE } from "../palette";

/** Blender'daki malzeme adı → sahnedeki yüzey. Dosyada yalnızca pişirilmiş gölge vardır (köşe rengi); renkler theme.scene'den gelir. */
export const FINISH: Record<string, { color: Color; metal: number; rough: number; env: number; glow: number }> = {
  Panel: { color: PALETTE.clay, metal: 0.4, rough: 0.36, env: 1.9, glow: 0.05 },
  Panel_Koyu: { color: PALETTE.graphiteInset, metal: 0.45, rough: 0.32, env: 1.9, glow: 0.05 },
  Cila: { color: PALETTE.ink, metal: 0.2, rough: 0.08, env: 1.8, glow: 0 },
  Krom: { color: PALETTE.chrome, metal: 0.95, rough: 0.2, env: 2, glow: 0.04 },
  Celik: { color: PALETTE.steel, metal: 0.8, rough: 0.32, env: 2, glow: 0.04 },
};
