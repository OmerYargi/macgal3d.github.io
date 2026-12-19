"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";
import { world, type Vec3 } from "@/content/site.config";
import { STOP_ORDER } from "./stops";
import { scrollState } from "./scroll-store";
import { useQuality } from "./quality";

const v = (p: Vec3) => new Vector3(p[0], p[1], p[2]);
const L = world.lens;
/** Bakılan nokta bundan yakınsa (m) paralaks ve salınım orantılı azalır */
const PARALLAX_REACH = 2.6;
/** Dönüşte yatış (K25): bakış yönü saniyede 1 radyan dönerken kaç radyan yatılır, en çok kaç radyan */
const BANK = { perTurn: 0.03 * world.transit.bank, max: 0.045 * Math.min(1.5, world.transit.bank), ease: 4.5 };

/**
 * Kamera rayı (bkz. docs/DECISIONS.md → K22).
 * - Durakların kamera noktalarından (site.config.ts → world.cameras) iki yumuşak eğri kurar:
 *   biri kamera konumu, biri bakış noktası için. Tam sayı ilerlemede kamera tam o durağın noktasındadır.
 * - İlerleme zaten sönümlüdür (scroll-store): kamera, metin ve arayüz aynı değeri okur. Durakta bile
 *   ilerleme çok yavaş sürer; kamera hiç tam durmaz.
 * - Mercek nefes alır: durakta dar açı (portre gibi sakin), duraklar arasında geniş açı (hız hissi).
 * - Fare paralaksı yaylıdır (kritik sönümlü): kamera imlece göre birkaç santim kayar; bakış sabit kalır.
 *   Yakın çekimde (ödeme durağı, K41) kayma ve salınım uzaklıkla orantılı küçülür: aynı santimler yakında büyük bir dönüştür.
 * - Dönüşte yatış (K25): bakış yönü döndükçe kamera dönüş yönüne birkaç derece yatar (uçan kamera hissi);
 *   durakta bakış dönmediği için ufuk düzdür.
 * - Hareketi azalt: kamera uçmaz, en yakın durağa doğrudan geçer; salınım, paralaks ve yatış yoktur.
 */
export function CameraRig() {
  const { portrait, reduced } = useQuality();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  const curves = useMemo(() => {
    const cams = STOP_ORDER.map((k) => world.cameras[k]);
    const pos = cams.map((c) => v(portrait && "mobilePosition" in c && c.mobilePosition ? c.mobilePosition : c.position));
    const tgt = cams.map((c) => v(portrait && "mobileTarget" in c && c.mobileTarget ? c.mobileTarget : c.target));
    return {
      position: new CatmullRomCurve3(pos, false, "centripetal"),
      target: new CatmullRomCurve3(tgt, false, "centripetal"),
    };
  }, [portrait]);

  const tmp = useMemo(() => ({ pos: new Vector3(), target: new Vector3(), right: new Vector3(), up: new Vector3(), dir: new Vector3() }), []);
  // paralaks yayı: konum + hız
  const par = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  // yatış: önceki karedeki bakış açısı (yatay düzlemde) ve o anki yatış
  const bank = useRef({ heading: 0, roll: 0, primed: false });

  useFrame((state, delta) => {
    const last = STOP_ORDER.length - 1;
    const p = Math.min(last, Math.max(0, scrollState.progress));
    const t = last > 0 ? p / last : 0;
    curves.position.getPoint(t, tmp.pos);
    curves.target.getPoint(t, tmp.target);

    // Mercek: durağa uzaklık (0 = durakta, 1 = iki durağın tam ortası)
    const away = Math.min(1, Math.abs(p - Math.round(p)) * 2);
    const k = away * away * (3 - 2 * away);
    const rest = portrait ? L.fovPortrait : L.fov;
    const travel = portrait ? L.fovPortraitTravel : L.fovTravel;
    const fov = reduced ? rest : rest + (travel - rest) * k;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    if (!reduced) {
      tmp.dir.subVectors(tmp.target, tmp.pos);
      const near = Math.min(1, tmp.dir.length() / PARALLAX_REACH);
      tmp.dir.normalize();
      tmp.right.crossVectors(tmp.dir, camera.up).normalize();
      tmp.up.crossVectors(tmp.right, tmp.dir).normalize();

      // Fare paralaksı: kritik sönümlü yay (ani değil, "ağır" bir kamera hissi)
      const dt = Math.min(0.05, delta);
      const stiffness = 16;
      const damping = 2 * Math.sqrt(stiffness);
      const s = par.current;
      s.vx += ((scrollState.pointer.x - s.x) * stiffness - s.vx * damping) * dt;
      s.vy += ((scrollState.pointer.y - s.y) * stiffness - s.vy * damping) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Boşta hafif salınım: kamera elde tutuluyormuş gibi, durakta bile yaşar
      const time = state.clock.elapsedTime;
      const swayX = Math.sin(time * 0.23) * L.sway;
      const swayY = Math.sin(time * 0.31 + 1.3) * L.sway * 0.6;

      tmp.pos
        .addScaledVector(tmp.right, (s.x * L.parallax[0] + swayX) * near)
        .addScaledVector(tmp.up, (s.y * L.parallax[1] + swayY) * near);
    }

    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.target);

    if (!reduced && BANK.perTurn > 0) {
      const dt = Math.min(0.05, Math.max(0.001, delta));
      const b = bank.current;
      // bakış yönünün yatay düzlemdeki açısı; sola dönerken artar
      const heading = Math.atan2(-tmp.dir.x, -tmp.dir.z);
      let turn = heading - b.heading;
      if (turn > Math.PI) turn -= Math.PI * 2;
      else if (turn < -Math.PI) turn += Math.PI * 2;
      b.heading = heading;
      const rate = b.primed ? turn / dt : 0;
      b.primed = true;
      const want = Math.min(BANK.max, Math.max(-BANK.max, rate * BANK.perTurn));
      b.roll += (want - b.roll) * (1 - Math.exp(-BANK.ease * dt));
      // +Z çevresinde artı dönüş = sola yatış (ufuk saat yönünde eğilir)
      if (Math.abs(b.roll) > 1e-5) camera.rotateZ(b.roll);
    }
  });

  return null;
}
