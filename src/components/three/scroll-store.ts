"use client";

import { world } from "@/content/site.config";
import { getOverlay } from "./ui-store";

/**
 * Kaydırma → yolculuk ilerlemesi köprüsü (bkz. docs/DECISIONS.md → K22, K25).
 *
 * Sayfadaki her bölüm `data-chapter="n"` taşır ve uzun bir kaydırma payına sahiptir
 * (site.config.ts → world.track). Bir bölümün üst kenarı ekranın tepesine geldiğinde ilerleme tam `n`
 * olur. İki bölüm arasında:
 *   - aralığın başında ve sonunda kamera durakta "dinlenir" (HOLD) ama tam durmaz (CREEP),
 *   - ortada bir sonraki durağa süzülür (smoothstep).
 *
 * İki değer tutulur: `target` (kaydırmanın o anki karşılığı) ve `progress` (onu izleyen değer).
 * Kamera, metin sahnesi, sayaç ve ilerleme çizgisi `progress`i okur: hepsi aynı anda varır.
 * React render'ı tetiklenmez; aboneler DOM'u / sahneyi doğrudan günceller.
 *
 * İzleme (K25) bir kamera arabası gibidir: hız aniden değişmez (yumuşak kalkış), komşu durağa giderken
 * `cruise` hızını aşmaz (tekerlek savrulunca kamera sıçramaz, sabit hızla seyreder), hedefe yaklaşırken
 * yavaşlayarak oturur. Kaydırma iki durağın arasında bırakılırsa geçiş kendiliğinden tamamlanır (`settle`).
 */

type Anchor = { y: number; index: number };

const { hold: HOLD, creep: CREEP, damp: DAMP, cruise: CRUISE, settle: SETTLE } = world.track;
/** Hızın hedef hıza yaklaşma oranı. 4 × DAMP = kritik sönüm: en hızlı, hedefi aşmayan oturma. */
const ACCEL = DAMP * 4;

const state = {
  /** Kaydırmanın karşılığı olan sürekli durak indeksi (0 … durakSayısı-1) */
  target: 0,
  /** `target`i izleyen değer: sahnenin ve arayüzün okuduğu ilerleme */
  progress: 0,
  /** Etkin (en yakın) durak */
  active: 0,
  /** Durak sayısı (ölçümden) */
  count: 1,
  /** Fare konumu, -1 … 1 */
  pointer: { x: 0, y: 0 },
  /** İlerleme hızı (durak/sn, mutlak) */
  velocity: 0,
  /** "Hareketi azalt": ilerleme sönümlenmez, en yakın durağa atlar */
  reduced: false,
};

let anchors: Anchor[] = [];
let started = false;
let raf = 0;
let lastT = 0;
/** İlerlemenin işaretli hızı (durak/sn) — izleyicinin iç durumu */
let speed = 0;
const activeListeners = new Set<() => void>();
const frameListeners = new Set<() => void>();

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function measure() {
  const sy = window.scrollY;
  anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"))
    .map((el) => ({ y: Math.max(0, el.getBoundingClientRect().top + sy), index: Number(el.dataset.chapter) }))
    .sort((a, b) => a.y - b.y);
  // Sayfanın en üstü her zaman tam olarak ilk duraktır
  if (anchors.length) anchors[0].y = 0;
  state.count = Math.max(1, anchors.length);
  readTarget();
  tick();
}

/** Kaydırma konumunun düştüğü bölüm aralığı ve o aralıktaki payı (0–1). İlk bölümden önce / sondan sonra: null. */
function locate(y: number) {
  if (anchors.length < 2) return null;
  if (y <= anchors[0].y || y >= anchors[anchors.length - 1].y) return null;
  let i = 0;
  while (i < anchors.length - 2 && y > anchors[i + 1].y) i++;
  const a = anchors[i];
  const b = anchors[i + 1];
  return { a, b, f: (y - a.y) / Math.max(1, b.y - a.y) };
}

function readTarget() {
  if (!anchors.length) return;
  const y = window.scrollY;
  const seg = locate(y);
  if (!seg) {
    state.target = y <= anchors[0].y ? anchors[0].index : anchors[anchors.length - 1].index;
    return;
  }
  // dinlenme + süzülme, üstüne hiç durmayan ince bir ilerleme
  const g = smooth(HOLD, 1 - HOLD, seg.f) * (1 - CREEP) + seg.f * CREEP;
  state.target = seg.a.index + (seg.b.index - seg.a.index) * g;
}

function step(now: number) {
  raf = 0;
  const dt = Math.min(0.1, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;
  const goal = state.reduced ? Math.round(state.target) : state.target;
  const prev = state.progress;

  if (state.reduced || (Math.abs(goal - prev) < 0.0004 && Math.abs(speed) < 0.004)) {
    // çok yaklaşınca tam değere oturur
    state.progress = goal;
    speed = 0;
  } else {
    // Uzun bir karede (takılma) çözüm bozulmasın: en çok 1/120 sn'lik alt adımlarla ilerle
    const steps = Math.ceil(dt / (1 / 120));
    const h = dt / steps;
    const gain = 1 - Math.exp(-ACCEL * h);
    let p = prev;
    for (let i = 0; i < steps; i++) {
      const diff = goal - p;
      const dist = Math.abs(diff);
      // İstenen hız mesafeyle orantılıdır (yaklaştıkça yavaşlar) ama tavanı aşmaz. Tavan komşu durak için
      // `cruise`tur; birden çok durak atlanıyorsa mesafeyle büyür (yoksa uzak atlama saniyeler sürerdi).
      const cap = CRUISE * Math.max(1, 1 + (dist - 1) * 2);
      const want = Math.sign(diff) * Math.min(DAMP * dist, cap);
      // Hız, istenen hıza üstel olarak yaklaşır: ivme süreklidir, kalkışta ve yön değişiminde sarsıntı olmaz
      speed += (want - speed) * gain;
      p += speed * h;
    }
    state.progress = p;
  }
  state.velocity = Math.abs(state.progress - prev) / dt;

  const active = Math.round(state.progress);
  if (active !== state.active) {
    state.active = active;
    activeListeners.forEach((l) => l());
  }
  frameListeners.forEach((l) => l());
  if (state.progress !== goal) tick();
  else state.velocity = 0;
}

function tick() {
  if (raf) return;
  // döngü durmuşken ilk karede dev bir "dt" oluşmasın
  if (!lastT || performance.now() - lastT > 200) lastT = performance.now() - 16;
  raf = requestAnimationFrame(step);
}

/** Sönümleme olmadan hedefe otur: sayfa ortasında açılırsa kamera oraya "uçmaz", orada başlar. */
function snap() {
  state.progress = state.reduced ? Math.round(state.target) : state.target;
  state.active = Math.round(state.progress);
  state.velocity = 0;
  speed = 0;
  activeListeners.forEach((l) => l());
  frameListeners.forEach((l) => l());
}

/* -------------------------------------------------------------------------- */
/*  Geçişi tamamlama (K25)                                                     */
/*  İki durağın arasında metin yoktur; orada durmanın anlamı da yoktur.        */
/*  Kullanıcı kaydırmayı geçişin ortasında bırakırsa sayfa, kaydırdığı         */
/*  yöndeki durağa kadar kendiliğinden ilerler. Kullanıcının her girdisi       */
/*  (tekerlek, dokunma, klavye, bağlantı) bunu anında keser.                   */
/* -------------------------------------------------------------------------- */

type Glide = { from: number; to: number; t0: number; duration: number; last: number };

let glide: Glide | null = null;
let glideRaf = 0;
let idleTimer = 0;
/** Son kullanıcı kaydırmasının yönü (+1 aşağı, -1 yukarı) */
let heading = 0;
let lastY = 0;
let touching = false;
/** Fare ya da dokunmatik yüzey (dokunmatik ekran değil) */
let finePointer = false;

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

const canSettle = () =>
  SETTLE.enabled &&
  finePointer &&
  !touching &&
  !state.reduced &&
  getOverlay() === null &&
  document.documentElement.dataset.stage === "on";

function stopGlide() {
  glide = null;
  if (glideRaf) cancelAnimationFrame(glideRaf);
  glideRaf = 0;
}

function armSettle() {
  window.clearTimeout(idleTimer);
  if (!SETTLE.enabled) return;
  idleTimer = window.setTimeout(settle, SETTLE.idle * 1000);
}

function settle() {
  idleTimer = 0;
  if (glide || !canSettle()) return;
  const y = window.scrollY;
  const seg = locate(y);
  // dinlenme payında durmak serbesttir; yalnızca geçişin ortası tamamlanır
  if (!seg || seg.f <= HOLD || seg.f >= 1 - HOLD) return;
  const forward = heading > 0 || (heading === 0 && seg.f >= 0.5);
  const to = forward ? seg.b.y : seg.a.y;
  const distance = Math.abs(to - y);
  if (distance < 1) return;
  glide = {
    from: y,
    to,
    t0: performance.now(),
    duration: Math.max(0.4, distance / (SETTLE.pace * window.innerHeight)),
    last: y,
  };
  glideRaf = requestAnimationFrame(glideStep);
}

function glideStep(now: number) {
  glideRaf = 0;
  if (!glide) return;
  // Sayfayı başka bir şey kaydırdıysa (bağlantı, klavye, odak) ya da koşullar değiştiyse bırak
  if (Math.abs(window.scrollY - glide.last) > 2 || !canSettle()) {
    glide = null;
    return;
  }
  const u = Math.min(1, Math.max(0, (now - glide.t0) / (glide.duration * 1000)));
  // Hızlı başlar (kamera zaten hareket hâlinde), yavaşlayarak biter
  const eased = 1 - Math.pow(1 - u, 1.5);
  window.scrollTo({ top: glide.from + (glide.to - glide.from) * eased, behavior: "instant" });
  // tarayıcı konumu yuvarlayabilir: karşılaştırma için gerçekte oturduğu değeri sakla
  glide.last = window.scrollY;
  if (u < 1) glideRaf = requestAnimationFrame(glideStep);
  else glide = null;
}

/** Kullanıcı girdisi: tamamlama kesilir; girdi bitince yeniden değerlendirilir. */
function onUserInput() {
  stopGlide();
  armSettle();
}

function onScroll() {
  const y = window.scrollY;
  // kendi kaydırmamız yön bilgisini ve bekleme sayacını değiştirmez
  const own = glide !== null && Math.abs(y - glide.last) <= 2;
  if (!own) {
    if (y !== lastY) heading = y > lastY ? 1 : -1;
    armSettle();
  }
  lastY = y;
  readTarget();
  tick();
}

function onPointer(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
}

/** Dinleyicileri bir kez kurar (birden çok bileşen çağırabilir). */
export function startScrollStore() {
  if (typeof window === "undefined") return;
  if (started) {
    // istemci tarafı sayfa geçişinden sonra bölümler yeniden oluşur: yeniden ölç ve oradan başla
    stopGlide();
    measure();
    snap();
    return;
  }
  started = true;
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  state.reduced = mq.matches;
  mq.addEventListener("change", () => {
    state.reduced = mq.matches;
    tick();
  });
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  finePointer = fine.matches;
  fine.addEventListener("change", () => {
    finePointer = fine.matches;
  });
  measure();
  snap();
  lastY = window.scrollY;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("wheel", onUserInput, { passive: true });
  window.addEventListener(
    "touchstart",
    () => {
      touching = true;
      stopGlide();
    },
    { passive: true },
  );
  const touchEnd = () => {
    touching = false;
    armSettle();
  };
  window.addEventListener("touchend", touchEnd, { passive: true });
  window.addEventListener("touchcancel", touchEnd, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (SCROLL_KEYS.has(e.key)) onUserInput();
  });
  // Yazı tipleri / görseller yüklenince bölüm konumları değişebilir
  new ResizeObserver(() => measure()).observe(document.body);
}

export const scrollState = state as Readonly<typeof state>;

/** Etkin durak değişince çağrılır. */
export function subscribeActive(cb: () => void) {
  activeListeners.add(cb);
  return () => {
    activeListeners.delete(cb);
  };
}

/** İlerleme değiştiği her karede çağrılır (metin sahnesi, sayaç; "hareketi azalt"ta tek kare çizdirme). */
export function subscribeFrame(cb: () => void) {
  frameListeners.add(cb);
  return () => {
    frameListeners.delete(cb);
  };
}

export const getActive = () => state.active;
