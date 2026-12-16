import Link from "next/link";
import { LegacyRedirect } from "@/components/layout/LegacyRedirect";
import { SiteShell } from "@/components/layout/SiteShell";
import { panels } from "@/content/site.config";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="pt-[calc(var(--header-h)+clamp(3rem,10vw,9rem))] pb-[clamp(4rem,10vw,9rem)]">
        <LegacyRedirect />
        <div className="container-x">
          <p className="t-label text-primary">404</p>
          <h1 className="t-page mt-6 max-w-[18ch]">Aradığınız sayfa bulunamadı</h1>
          <p className="t-lead mt-6">Sayfa taşınmış veya kaldırılmış olabilir.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary">
              Ana Sayfa
            </Link>
            <Link href={`/#${panels.contact.id}`} className="btn-secondary">
              {panels.contact.label}
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
