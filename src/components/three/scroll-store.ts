"use client";

/**
 * Kaydırma → 3D ilerleme köprüsü.
 *
 * Sayfadaki her durak bölümü `data-stop-index="n"` taşır. Bir bölüm ekranın ortasına geldiğinde
 * ilerleme tam `n` olur; iki bölüm arasında kalan kaydırma, kamerayı iki durak arasında taşır.
 * Bölüm ortalarında kısa bir "bekleme" (HOLD) vardır: metin okunurken kamera durur.
 *
 * Telefonda 3D, bölümün başındaki boşlukta (`data-stop-window`) görünür, metin onun altındadır.
 * O yerleşimde durak, bölümün değil bu pencerenin ekran ortasına geldiği andır: sahne tam
 * göründüğünde kamera da yerinde olur. (Pencere gizliyse — masaüstü — bölümün ortası kullanılır.)
 *
 * React render'ı tetiklemez: 3D tarafı değeri her karede okur (useFrame). Yalnızca etkin durak
 * değiştiğinde aboneler (durak gezgini) bilgilendirilir.
 */

type Anchor = { y: number; index: number };

const HOLD = 0.2; // her aralığın başı ve sonundaki bekleme payı (0–0.5)

const state = {
  /** Sürekli durak indeksi (0 … durakSayısı-1) */
  progress: 0,
  /** Etkin (en yakın) durak */
  active: 0,
  /** Fare konumu, -1 … 1 */
  pointer: { x: 0, y: 0 },
  /** Kaydırma hızı (piksel/sn, sönümlü) — hızlı geçişte çözünürlüğü geçici düşürmek için */
  velocity: 0,
};

let anchors: Anchor[] = [];
let lastY = 0;
let lastT = 0;
let started = false;
const listeners = new Set<() => void>();

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function measure() {
  const vh = window.innerHeight;
  const sy = window.scrollY;
  anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-stop-index]"))
    .map((el) => {
      const win = el.querySelector<HTMLElement>("[data-stop-window]");
      const r = (win && win.offsetHeight > 0 ? win : el).getBoundingClientRect();
      // 0'ın altına inmez: sayfanın en üstü her zaman tam olarak ilk duraktır
      return { y: Math.max(0, r.top + sy + r.height / 2 - vh / 2), index: Number(el.dataset.stopIndex) };
    })
    .sort((a, b) => a.y - b.y);
  update();
}

function update() {
  if (!anchors.length) return;
  const y = window.scrollY;
  let p: number;
  if (y <= anchors[0].y) p = anchors[0].index;
  else if (y >= anchors[anchors.length - 1].y) p = anchors[anchors.length - 1].index;
  else {
    let i = 0;
    while (i < anchors.length - 2 && y > anchors[i + 1].y) i++;
    const a = anchors[i];
    const b = anchors[i + 1];
    const f = (y - a.y) / Math.max(1, b.y - a.y);
    p = a.index + (b.index - a.index) * smooth(HOLD, 1 - HOLD, f);
  }
  state.progress = p;

  const now = performance.now();
  const dt = Math.max(1, now - lastT);
  state.velocity = state.velocity * 0.8 + (Math.abs(y - lastY) / dt) * 1000 * 0.2;
  lastY = y;
  lastT = now;

  const active = Math.round(p);
  if (active !== state.active) {
    state.active = active;
    listeners.forEach((l) => l());
  }
}

// "her kaydırmada" dinlemek isteyenler için (ör. hareketi azalt modunda tek kare çizdirme)
const frameListeners = new Set<() => void>();

function onScroll() {
  update();
  frameListeners.forEach((l) => l());
}

function onPointer(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
}

/** Dinleyicileri bir kez kurar (birden çok bileşen çağırabilir). */
export function startScrollStore() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastY = window.scrollY;
  lastT = performance.now();
  measure();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pointermove", onPointer, { passive: true });
  // Yazı tipleri / görseller yüklenince bölüm yükseklikleri değişebilir
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
}

export const scrollState = state as Readonly<typeof state>;

/** Etkin durak değişince çağrılır. */
export function subscribeActive(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Her kaydırma olayında çağrılır. */
export function subscribeScroll(cb: () => void) {
  frameListeners.add(cb);
  return () => {
    frameListeners.delete(cb);
  };
}

export const getActive = () => state.active;
