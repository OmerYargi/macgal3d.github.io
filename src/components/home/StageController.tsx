"use client";

import { useEffect, useLayoutEffect } from "react";
import { world } from "@/content/site.config";
import { hasWebGL } from "@/components/three/ExperienceLoader";
import { scrollState, startScrollStore, subscribeFrame } from "@/components/three/scroll-store";
import { resetUi } from "@/components/three/ui-store";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Metin sahnesinin yönetmeni (görünür çıktısı yoktur; DOM'u doğrudan günceller, React render'ı tetiklemez).
 * - Kamera bir durağa vardığında (ilerleme o durağa `world.track.show`dan yakınken) o bölümün metni
 *   görünür (`data-active`); duraklar arasında ekranda metin olmaz, yalnızca yolculuk.
 * - Üstteki sayaç, sağ kenardaki işaretler ve ilerleme çizgisi aynı ilerlemeyi izler.
 * - Geçiş çerçevesi (sinema şeritleri + kenar karartması, K25) kamera duraklar arasındayken girer.
 * - Klavye: Tab ile başka bir bölümdeki bağlantıya gelinirse sayfa o bölüme kaydırılır
 *   (görünmeyen bir öğe odakta kalmaz).
 * `names`: durak adları (sayaç için), durak sırasıyla.
 */
export function StageController({ names }: { names: readonly string[] }) {
  // İstemci tarafı sayfa geçişinde (blog → ana sayfa) kök betik çalışmaz: düzeni burada belirle.
  // Ayrılırken ana sayfaya özgü tüm <html> işaretleri temizlenir (blog etkilenmesin).
  useLayoutEffect(() => {
    const html = document.documentElement;
    if (!html.dataset.stage) html.dataset.stage = hasWebGL() ? "on" : "off";
    return () => {
      delete html.dataset.stage;
      delete html.dataset.scene;
      delete html.dataset.overlay;
      html.style.overflow = "";
      resetUi();
    };
  }, []);

  useEffect(() => {
    startScrollStore();
    const root = document.querySelector<HTMLElement>(".cine");
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-chapter]"));
    const fill = root.querySelector<HTMLElement>("[data-rail-fill]");
    const num = root.querySelector<HTMLElement>("[data-counter-num]");
    const name = root.querySelector<HTMLElement>("[data-counter-name]");
    const ticks = Array.from(root.querySelectorAll<HTMLElement>("[data-tick]"));
    const bars = Array.from(root.querySelectorAll<HTMLElement>("[data-transit-bar]"));
    const vignette = root.querySelector<HTMLElement>("[data-transit-vignette]");
    const framed = world.transit.bars > 0 || world.transit.vignette > 0;
    const last = Math.max(1, sections.length - 1);
    const SHOW = world.track.show;
    let shown = -2;
    let near = -1;
    let frame = -1;

    const apply = () => {
      const p = scrollState.progress;
      const r = Math.round(p);
      // Geçiş çerçevesi (K25): durağa uzaklık 0 (durakta) … 1 (iki durağın tam ortası). Şeritler metin
      // çekilirken girer, metin belirirken çıkar; "hareketi azalt"ta ilerleme hep tam sayıdır → hiç görünmez.
      if (framed) {
        const away = Math.min(1, Math.abs(p - r) * 2);
        const t = Math.min(1, Math.max(0, (away - 0.26) / 0.5));
        const k = Math.round(t * t * (3 - 2 * t) * 500) / 500;
        if (k !== frame) {
          frame = k;
          for (const b of bars) b.style.transform = `scaleY(${k})`;
          if (vignette) vignette.style.opacity = String(k);
        }
      }
      // Uzak bir bölüme atlanırken (kamera hedefinden bir duraktan fazla gerideyken) aradaki
      // bölümlerin metni yanıp sönmesin: metin yalnızca kamera hedefine yaklaşınca görünür.
      const arriving = Math.abs(scrollState.target - p) < 0.75;
      const vis = arriving && Math.abs(p - r) < SHOW ? r : -1;
      if (vis !== shown) {
        shown = vis;
        root.dataset.shown = String(vis);
        sections.forEach((s, i) => s.toggleAttribute("data-active", i === vis));
        window.dispatchEvent(new Event("mv:chapter"));
      }
      if (r !== near) {
        near = r;
        if (num) num.textContent = pad(r + 1);
        if (name) name.textContent = names[r] ?? "";
        ticks.forEach((t, i) => {
          if (i === r) t.setAttribute("aria-current", "step");
          else t.removeAttribute("aria-current");
        });
      }
      if (fill) fill.style.transform = `scaleY(${Math.min(1, Math.max(0, p / last))})`;
    };
    apply();
    const off = subscribeFrame(apply);

    const onFocus = (e: FocusEvent) => {
      if (document.documentElement.dataset.stage !== "on") return;
      const sec = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-chapter]");
      if (!sec || Number(sec.dataset.chapter) === Math.round(scrollState.target)) return;
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    };
    root.addEventListener("focusin", onFocus);
    return () => {
      off();
      root.removeEventListener("focusin", onFocus);
    };
  }, [names]);

  return null;
}
