import { Vector3, type Camera, type Object3D } from "three";
import { home } from "@/content/site.config";
import { MARK } from "./stage-layout";

const { width: IMG_W, height: IMG_H } = home.contact.wordmark;
/** Yazının altında, bölüm başlığına kadar kalması gereken boşluk (px) */
const CLEAR = 14;

type Box = { left: number; right: number; top: number };

/**
 * M'nin altındaki MOBVEND yazısı (K40). Yazı 3B nesne değil, HTML katmanındaki logo görselidir
 * (home/Chapters.tsx → `data-mark-word`); burada her karede M'nin ekrandaki yerine taşınır.
 *
 * `place` yazıyı yerleştirir ve M'nin ne kadar yükselmesi gerektiğini (dünya birimi) döndürür: kısa ekranda yazı
 * bölüm başlığına değecekse M ile birlikte yukarı kayar. Üst menüye kadar yer yoksa (yatay tutulan telefon) yazı gösterilmez.
 * - `group`: M'nin merkezindeki, kayması eklenmemiş grup · `size`: M'nin o gruptaki ölçüsü · `shown` 0–1: yazının görünürlüğü
 */
export function createMarkWord() {
  const a = new Vector3();
  const b = new Vector3();
  let el: HTMLElement | null = null;
  let texts: Box[] = [];
  let age = 0;
  let width = 0;
  let menu = 0;
  let fits = true;
  let seen = "";

  /** Yazının değmemesi gereken metinler: bölüm adı ve başlık */
  const measure = () => {
    const main = el?.closest(".stage-main");
    texts = Array.from(main?.querySelectorAll(".stage-meta > :last-child, .stage-title") ?? [], (t) => t.getBoundingClientRect());
    menu = document.querySelector(".cine-top")?.getBoundingClientRect().bottom ?? 0;
  };
  const hide = () => {
    if (el && el.style.opacity !== "0") el.style.opacity = "0";
    age = 0;
  };

  return {
    hide,
    place(group: Object3D, camera: Camera, screen: { width: number; height: number }, size: readonly [number, number], shown: number) {
      if (!el?.isConnected) el = document.querySelector<HTMLElement>("[data-mark-word]");
      if (!el || shown <= 0) {
        hide();
        return 0;
      }
      // Yerleşim okuması pahalıdır: yazı belirirken ve sonra seyrek aralıklarla yapılır
      // Sığıp sığmadığına yazı belirirken ve ekran değişince karar verilir: M süzülürken yazı yanıp sönmez
      const key = `${screen.width}x${screen.height}`;
      const decide = age === 0 || key !== seen;
      seen = key;
      if (decide || age % 20 === 0) measure();
      age++;
      group.updateWorldMatrix(true, false);
      a.set(-size[0] / 2, -size[1] / 2, 0).applyMatrix4(group.matrixWorld).project(camera);
      b.set(size[0] / 2, -size[1] / 2, 0).applyMatrix4(group.matrixWorld).project(camera);
      const mark = ((b.x - a.x) / 2) * screen.width;
      const w = mark * MARK.word.width;
      const h = (w * IMG_H) / IMG_W;
      const x = ((a.x + b.x) / 4 + 0.5) * screen.width - w / 2;
      const foot = (0.5 - (a.y + b.y) / 4) * screen.height;
      const y = foot + mark * MARK.word.gap;
      const limit = Math.min(...texts.filter((t) => t.left < x + w && t.right > x).map((t) => t.top), screen.height);
      const over = Math.max(0, y + h + CLEAR - limit);
      if (decide) fits = over === 0 || foot - (mark * size[1]) / size[0] - over >= menu;
      if (!fits) {
        el.style.opacity = "0";
        return 0;
      }
      if (Math.abs(w - width) > 0.5) {
        width = w;
        el.style.width = `${w.toFixed(1)}px`;
      }
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${(y - over + (1 - shown) * h * 0.9).toFixed(2)}px, 0)`;
      el.style.opacity = shown.toFixed(3);
      return (over * shown * size[0]) / mark;
    },
  };
}
