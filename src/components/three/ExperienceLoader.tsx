"use client";

import dynamic from "next/dynamic";
import { useEffect, useSyncExternalStore } from "react";

/**
 * 3D deneyimin giriş kapısı (ana sayfada, metin bölümlerinin ARKASINDA sabit durur).
 * - 3D kodu yalnızca istemcide ve ayrı bir parça (chunk) olarak yüklenir (ssr: false):
 *   ilk HTML ve metinler 3D kütüphanesini beklemez.
 * - WebGL yoksa 3D hiç yüklenmez; yerine aynı renk dünyasında statik bir zemin kalır.
 *   İçerik zaten HTML olduğu için site eksiksiz okunur.
 */
const Experience = dynamic(() => import("./Experience"), { ssr: false, loading: () => null });

let webglCache: boolean | null = null;
function hasWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

const noop = () => () => {};

export function ExperienceLoader() {
  // Sunucuda ve hidrasyonda false; istemcide gerçek değer
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const isClient = useSyncExternalStore(noop, () => true, () => false);

  // WebGL yoksa yükleme ekranını hemen kaldır
  useEffect(() => {
    if (isClient && !webgl) document.documentElement.dataset.scene = "ready";
  }, [isClient, webgl]);

  return (
    <div aria-hidden="true" className="scene-fallback fixed inset-0 z-0">
      {webgl && <Experience />}
    </div>
  );
}
