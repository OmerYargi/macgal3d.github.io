"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";
import { easing } from "maath";
import { world, type Vec3 } from "@/content/site.config";
import { STOP_ORDER } from "./stops";
import { scrollState } from "./scroll-store";
import { useQuality } from "./quality";

const v = (p: Vec3) => new Vector3(p[0], p[1], p[2]);

/**
 * Kamera rayı.
 * - Durakların kamera noktalarından (site.config.ts → world.cameras) iki yumuşak eğri kurar:
 *   biri kamera konumu, biri bakış noktası için. `getPoint(t)` parametrik olduğu için
 *   tam sayı ilerlemede kamera tam olarak o durağın noktasındadır.
 * - Dikey ekranlarda (telefon) `mobilePosition/mobileTarget` kullanılır ve görüş açısı genişler.
 * - Fare paralaksı: kamera, imlece göre birkaç santim kayar; bakış noktası sabit kalır.
 * - Hareketi azalt: kamera uçmaz, en yakın durağa doğrudan geçer.
 */
export function CameraRig() {
  const { portrait, reduced } = useQuality();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const regress = useThree((s) => s.performance.regress);

  const curves = useMemo(() => {
    const cams = STOP_ORDER.map((k) => world.cameras[k]);
    const pos = cams.map((c) => v(portrait && "mobilePosition" in c && c.mobilePosition ? c.mobilePosition : c.position));
    const tgt = cams.map((c) => v(portrait && "mobileTarget" in c && c.mobileTarget ? c.mobileTarget : c.target));
    return {
      position: new CatmullRomCurve3(pos, false, "centripetal"),
      target: new CatmullRomCurve3(tgt, false, "centripetal"),
    };
  }, [portrait]);

  const tmp = useMemo(
    () => ({ pos: new Vector3(), target: new Vector3(), look: new Vector3(), right: new Vector3(), up: new Vector3(), dir: new Vector3() }),
    [],
  );
  const lookAt = useRef<Vector3 | null>(null);
  const par = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    const last = STOP_ORDER.length - 1;
    const p = reduced ? Math.round(scrollState.progress) : scrollState.progress;
    const t = Math.min(1, Math.max(0, p / last));
    curves.position.getPoint(t, tmp.pos);
    curves.target.getPoint(t, tmp.target);

    // Görüş açısı: dikey ekranda daha geniş
    const fov = portrait ? 52 : 38;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    if (reduced || !lookAt.current) {
      camera.position.copy(tmp.pos);
      lookAt.current = (lookAt.current ?? new Vector3()).copy(tmp.target);
      camera.lookAt(lookAt.current);
      return;
    }

    // Fare paralaksı (sönümlü)
    easing.damp(par.current, "x", scrollState.pointer.x, 0.6, delta);
    easing.damp(par.current, "y", scrollState.pointer.y, 0.6, delta);
    tmp.dir.subVectors(tmp.target, tmp.pos).normalize();
    tmp.right.crossVectors(tmp.dir, camera.up).normalize();
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize();
    tmp.pos.addScaledVector(tmp.right, par.current.x * 0.22).addScaledVector(tmp.up, par.current.y * 0.14);

    easing.damp3(camera.position, tmp.pos, 0.38, delta);
    easing.damp3(lookAt.current, tmp.target, 0.32, delta);
    camera.lookAt(lookAt.current);

    // Hızlı kaydırmada çözünürlüğü geçici düşür (AdaptiveDpr ile birlikte çalışır)
    if (scrollState.velocity > 1800) regress();
  });

  return null;
}
