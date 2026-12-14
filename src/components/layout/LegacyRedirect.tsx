"use client";

import { useEffect } from "react";
import rules from "@/lib/legacy-redirects.json";
import { BASE_PATH } from "@/lib/base-path";

/**
 * 404 sayfasında çalışır: eski WordPress adreslerini (ör. /wp-content/uploads/2024/05/logo.webp,
 * /category/haberler/) yeni karşılıklarına tarayıcıda yönlendirir. GitHub Pages sunucu tarafı
 * yönlendirme yapamadığı için bu, ziyaretçi içindir; arama motorları için tam adresler build sırasında
 * ayrı yönlendirme sayfası olarak üretilir (scripts/legacy-redirects.mjs).
 */
export function LegacyRedirect() {
  useEffect(() => {
    let path = decodeURIComponent(window.location.pathname);
    if (BASE_PATH && path.startsWith(BASE_PATH)) path = path.slice(BASE_PATH.length) || "/";
    const slashed = path.endsWith("/") ? path : `${path}/`;

    let target: string | undefined = (rules.exact as Record<string, string>)[slashed];
    if (!target) {
      for (const [from, to] of Object.entries(rules.prefix as Record<string, string>)) {
        if (path.startsWith(from)) target = to;
      }
    }
    if (!target && path.startsWith(rules.uploads.from)) {
      const file = path.split("/").filter(Boolean).pop();
      if (file) target = `${rules.uploads.to}${file}`;
    }
    if (target) window.location.replace(`${BASE_PATH}${target}`);
  }, []);
  return null;
}
