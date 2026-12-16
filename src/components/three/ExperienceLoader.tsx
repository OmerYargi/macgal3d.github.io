"use client";

import dynamic from "next/dynamic";
import { useEffect, useSyncExternalStore } from "react";
import { markReady, setLoad } from "./ui-store";

/**
 * 3D deneyimin giriş kapısı (ana sayfada, metin sahnesinin ARKASINDA sabit durur).
 * - 3D kodu yalnızca istemcide ve ayrı bir parça (chunk) olarak yüklenir (ssr: false):
 *   ilk HTML ve metinler 3D kütüphanesini beklemez.
 * - WebGL yoksa 3D hiç yüklenmez; sayfa "akış" düzenine geçer (html[data-stage="off"]):
 *   bölümler alt alta, düz zeminde okunur. İçerik zaten HTML olduğu için site eksiksizdir.
 */
const Experience = dynamic(
  () =>
    import("./Experience").then((m) => {
      setLoad(0.35);
      return m;
    }),
  { ssr: false, loading: () => null },
);

declare global {
  interface Window {
    /** Sayfa başındaki satır içi betik bir kez ölçer (app/layout.tsx → stageBoot) */
    __mvWebgl?: boolean;
  }
}

export function hasWebGL() {
  if (typeof window === "undefined") return false;
  if (window.__mvWebgl !== undefined) return window.__mvWebgl;
  try {
    const canvas = document.createElement("canvas");
    window.__mvWebgl = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    window.__mvWebgl = false;
  }
  return window.__mvWebgl;
}

const noop = () => () => {};

export function ExperienceLoader() {
  // Sunucuda ve hidrasyonda false; istemcide gerçek değer
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const isClient = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!isClient) return;
    // WebGL yoksa yükleme ekranını hemen kaldır
    if (!webgl) return markReady();
    setLoad(0.15);
    // Yedek: sahne 9 sn içinde hazır olmazsa metin yine de görünsün (globals.css → .cine-loader ile aynı süre)
    const t = window.setTimeout(markReady, 9000);
    return () => window.clearTimeout(t);
  }, [isClient, webgl]);

  return (
    <div aria-hidden="true" className="cine-canvas">
      {webgl && <Experience />}
    </div>
  );
}
