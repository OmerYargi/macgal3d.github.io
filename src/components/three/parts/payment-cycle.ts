/**
 * Ödeme durağının döngüsü (sn). Kart (PaymentStop) ve terminalin onayı (ModelMachine, yedekte SpiralMachine) aynı saati
 * okur: kart cihazın yanında durur → ekrana yaklaşır → okunur → onay gelir → geri çekilir.
 */
export const PAYMENT = {
  cycle: 4.6,
  /** Kart yaklaşmaya başlar · ekrana değer · ekrandan ayrılır · yerine döner */
  approach: 0.3,
  touch: 1.35,
  leave: 2.75,
  back: 3.75,
  /** Onay ekranı: kart okunduktan sonra gelir, kart çekildikten sonra da bir süre görünür kalır */
  okFrom: 1.85,
  okTo: 4.1,
  /** "Hareketi azalt" modunda gösterilen an: kart ekranda */
  still: 1.6,
} as const;

/** Onay ekranının döngünün `t` anındaki görünürlüğü (0–1) */
export const approvalAt = (t: number) =>
  t > PAYMENT.okFrom && t < PAYMENT.okTo ? Math.min(1, (t - PAYMENT.okFrom) / 0.15, (PAYMENT.okTo - t) / 0.3) : 0;
