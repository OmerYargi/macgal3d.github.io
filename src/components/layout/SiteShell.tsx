import type { ReactNode } from "react";
import { CookieConsent } from "./CookieConsent";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { WhatsAppButton } from "./WhatsAppButton";

/**
 * Klasik sayfa kabuğu: üst menü + içerik + alt bilgi + WhatsApp düğmesi + çerez bandı.
 * Blog (liste ve yazılar) ile 404 sayfası kullanır. Ana sayfa bu kabuğu kullanmaz; kendi
 * sahnesini kurar (src/app/page.tsx, bkz. docs/DECISIONS.md → K22).
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
    </>
  );
}
