"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { X } from "lucide-react";
import { panels } from "@/content/site.config";
import { getOverlay, setOverlay, subscribeOverlay } from "@/components/three/ui-store";

/*
 * Paneller ve menü — ana sayfanın "alt sayfaları" (bkz. docs/DECISIONS.md → K22).
 *
 * Çözümler, Hakkımızda, SSS, İletişim ve hukuki metinler sayfada HTML olarak bulunur (arama motorları
 * ve JS'siz tarayıcılar okur); JS varken tam ekran birer katman olarak açılır. Adres çubuğundaki çapa
 * paneli belirler: mobvend.com/#sss doğrudan SSS'yi açar, tarayıcının Geri tuşu kapatır.
 */

const PANEL_IDS = new Set<string>(Object.values(panels).map((p) => p.id));
const MENU = "menu";
const MENU_DOM_ID = "cine-menu";

/** Paneli bu oturumda biz mi açtık (adres çubuğuna biz mi yazdık)? Öyleyse kapatırken geri gidilir. */
let pushed = false;
/** Kapanınca odağın döneceği öğe */
let trigger: HTMLElement | null = null;

const useOverlay = () => useSyncExternalStore(subscribeOverlay, getOverlay, () => null);
const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

function openPanel(id: string) {
  if (getOverlay() === id) return;
  if (PANEL_IDS.has(id) && window.location.hash !== `#${id}`) {
    // null: Next.js yönlendiricisi kendi geçmiş durumunu ekler ve adresi eşitler
    window.history.pushState(null, "", `#${id}`);
    pushed = true;
  }
  setOverlay(id);
}

function closeOverlay() {
  const cur = getOverlay();
  if (!cur) return;
  // Adres çubuğunda bu panelin (ya da içindeki bir hedefin) çapası mı var?
  const hashId = decodeURIComponent(window.location.hash.slice(1));
  const hashEl = hashId ? document.getElementById(hashId) : null;
  if (PANEL_IDS.has(cur) && hashEl?.closest<HTMLElement>("[data-panel]")?.id === cur) {
    if (pushed) {
      // Geri: çapa silinir, popstate dinleyicisi katmanı kapatır
      pushed = false;
      window.history.back();
      return;
    }
    // Doğrudan bağlantıyla gelindi: geri gitmek siteden çıkarır; yalnızca çapayı temizle
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  setOverlay(null);
}

/**
 * Tek sefer kurulur: çapa ↔ panel eşitlemesi, bağlantı tıklamaları, Esc, odak ve kaydırma kilidi.
 */
export function OverlayHost() {
  useEffect(() => {
    const html = document.documentElement;

    const syncFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (PANEL_IDS.has(id)) return setOverlay(id);
      // Bir panelin içindeki hedef (ör. #konum): paneli aç, hedefe kaydır
      const inner = id ? document.getElementById(id) : null;
      const host = inner?.closest<HTMLElement>("[data-panel]");
      if (inner && host) {
        setOverlay(host.id);
        requestAnimationFrame(() => inner.scrollIntoView({ block: "start" }));
        return;
      }
      if (getOverlay() && getOverlay() !== MENU) {
        pushed = false;
        setOverlay(null);
      }
    };

    // Katman açılıp kapanınca: sayfa kaydırması kilitlenir, arkadaki içerik etkisizleşir, odak taşınır
    const apply = () => {
      const id = getOverlay();
      html.style.overflow = id ? "hidden" : "";
      if (id) html.dataset.overlay = id;
      else delete html.dataset.overlay;
      document.querySelectorAll("[data-inert-on-overlay]").forEach((el) => el.toggleAttribute("inert", !!id));
      if (id) {
        const el = document.getElementById(id === MENU ? MENU_DOM_ID : id);
        if (el) {
          el.scrollTop = 0;
          requestAnimationFrame(() => el.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true }));
        }
      } else if (trigger) {
        const t = trigger;
        trigger = null;
        if (t.isConnected) t.focus({ preventScroll: true });
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
      const id = decodeURIComponent(url.hash.slice(1));

      // 1) Panel bağlantısı
      if (PANEL_IDS.has(id)) {
        e.preventDefault();
        if (!getOverlay()) trigger = a;
        openPanel(id);
        return;
      }
      const el = document.getElementById(id);
      if (!el) return;

      // 2) Bir panelin içindeki hedef (ör. #konum): paneli aç (adres panelin çapası olur), hedefe kaydır
      const host = el.closest<HTMLElement>("[data-panel]");
      if (host) {
        e.preventDefault();
        if (!getOverlay()) trigger = a;
        openPanel(host.id);
        requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
        return;
      }

      // 3) Yolculuktaki bir bölüm: açık katmanı kapat, oraya kaydır
      if (el.hasAttribute("data-chapter")) {
        e.preventDefault();
        pushed = false;
        trigger = null;
        setOverlay(null);
        window.history.replaceState(null, "", `#${id}`);
        el.scrollIntoView({ block: "start" });
      }
      // 4) Diğer çapalar (ör. "İçeriğe geç") tarayıcıya bırakılır
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && getOverlay()) {
        e.preventDefault();
        closeOverlay();
      }
    };

    const off = subscribeOverlay(apply);
    // capture + window: Next <Link> tıklamasından önce çalışır (aynı sayfadaki çapayı biz yönetiriz)
    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    syncFromHash();
    apply();

    return () => {
      off();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
      setOverlay(null);
      pushed = false;
      trigger = null;
    };
  }, []);

  return null;
}

/** Tam ekran panel. İçerik sunucuda render edilir; JS yokken sayfanın sonunda düz bir bölümdür. */
export function Panel({ id, label, closeLabel, children }: { id: string; label: string; closeLabel: string; children: ReactNode }) {
  const open = useOverlay() === id;
  const client = useIsClient();
  return (
    <section
      id={id}
      data-panel=""
      data-open={open}
      className="panel"
      role={client ? "dialog" : undefined}
      aria-modal={client ? true : undefined}
      aria-label={label}
    >
      <div className="panel-bar">
        <p className="panel-label">{label}</p>
        <button type="button" data-autofocus="" className="panel-close" onClick={closeOverlay}>
          {closeLabel}
          <X aria-hidden="true" className="size-4" strokeWidth={1.6} />
        </button>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

/** Menü düğmesi (telefon ve dikey ekran; geniş ekranda bağlantılar üst çubukta açık durur) */
export function MenuButton({ label }: { label: string }) {
  const open = useOverlay() === MENU;
  return (
    <button
      type="button"
      className="cine-menu-btn"
      aria-expanded={open}
      aria-controls={MENU_DOM_ID}
      onClick={(e) => {
        if (open) closeOverlay();
        else {
          trigger = e.currentTarget;
          setOverlay(MENU);
        }
      }}
    >
      {label}
      <span aria-hidden="true" className="cine-menu-icon" />
    </button>
  );
}

/** Tam ekran menü: bölümler + sayfalar + iletişim. İçerik sunucudan gelir. */
export function Menu({ label, closeLabel, children }: { label: string; closeLabel: string; children: ReactNode }) {
  const open = useOverlay() === MENU;
  return (
    <div id={MENU_DOM_ID} data-open={open} className="panel cine-menu" role="dialog" aria-modal="true" aria-label={label}>
      <div className="panel-bar">
        <p className="panel-label">{label}</p>
        <button type="button" data-autofocus="" className="panel-close" onClick={closeOverlay}>
          {closeLabel}
          <X aria-hidden="true" className="size-4" strokeWidth={1.6} />
        </button>
      </div>
      <div className="panel-body">{children}</div>
    </div>
  );
}
