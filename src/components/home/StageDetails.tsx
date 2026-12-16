"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";

/**
 * Bölümün ek bilgileri (logolar, teknik değerler, rakamlar).
 * - Geniş ekranda: sahnenin sağ altında her zaman görünür (düğme gizlidir).
 * - Telefonda / dikey ekranda: "Ayrıntılar" düğmesiyle alttan açılan bir sayfadır; sahne temiz kalır.
 * - Akış düzeninde (WebGL yok): metnin altında düz durur.
 * Bölüm değişince (`mv:chapter`) açık sayfa kendiliğinden kapanır.
 */
export function StageDetails({ label, closeLabel, title, children }: { label: string; closeLabel: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("mv:chapter", close);
    return () => window.removeEventListener("mv:chapter", close);
  }, []);

  return (
    <>
      <button type="button" className="stage-more rv" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {label}
        <Plus aria-hidden="true" className="size-4" strokeWidth={1.6} />
      </button>
      <aside id={id} className="stage-aside" data-open={open} aria-label={`${title}: ${label}`}>
        <button type="button" className="stage-aside-close" onClick={() => setOpen(false)} aria-label={closeLabel}>
          <X aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </button>
        {children}
      </aside>
    </>
  );
}
