"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";

type Consent = "granted" | "denied";

const STORAGE_KEY = "mobvend-consent";
const OPEN_EVENT = "mobvend:open-cookie-settings";
const CHANGE_EVENT = "mobvend:consent-change";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function writeConsent(v: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, v);
  } catch {
    /* gizli sekme vb. — tercih yalnızca bu oturumda geçerli olur */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

// Sunucuda "undefined" → bant SSR'da render edilmez, hidrasyon uyumsuzluğu olmaz
function useConsent() {
  return useSyncExternalStore<Consent | null | undefined>(subscribe, readConsent, () => undefined);
}

/** Footer'daki "Çerez tercihleri" bağlantısı — bandı yeniden açar */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Çerez tercihleri
    </button>
  );
}

export function CookieConsent() {
  const consent = useConsent();
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const open = () => setForceOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const decide = (v: Consent) => {
    writeConsent(v);
    setForceOpen(false);
    // Onay geri çekildiyse mevcut GA çerezlerini temizle ve yeniden yükle
    if (v === "denied" && consent === "granted") {
      document.cookie.split(";").forEach((c) => {
        const name = c.split("=")[0].trim();
        if (name.startsWith("_ga")) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
          document.cookie = `${name}=; Max-Age=0; path=/`;
        }
      });
      location.reload();
    }
  };

  const showBanner = consent !== undefined && (consent === null || forceOpen);

  return (
    <>
      {GA_ID && consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}

      {showBanner && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Çerez tercihleri"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-3xl rounded-2xl border border-line bg-white p-5 shadow-soft sm:inset-x-6 sm:bottom-6 sm:p-6"
        >
          <p className="text-sm leading-6 text-heading">
            Sitemizin düzgün çalışması için zorunlu çerezler kullanıyoruz. Ziyaret istatistiklerini anonim olarak ölçmek
            için onayınızla Google Analytics çerezleri kullanılır. Ayrıntılar için{" "}
            <Link href="/cerez-politikasi/" className="text-blue underline underline-offset-2">
              Çerez Politikası
            </Link>
            &apos;nı inceleyebilirsiniz.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => decide("denied")}
              className="btn border border-line px-6 py-3 text-heading normal-case hover:bg-soft"
            >
              Yalnızca zorunlu
            </button>
            <button type="button" onClick={() => decide("granted")} className="btn-primary px-6 py-3 normal-case">
              Kabul et
            </button>
          </div>
        </div>
      )}
    </>
  );
}
