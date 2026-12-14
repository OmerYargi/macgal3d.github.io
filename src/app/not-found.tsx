import Link from "next/link";
import { LegacyRedirect } from "@/components/layout/LegacyRedirect";

export default function NotFound() {
  return (
    <section className="bg-soft pt-44 pb-32">
      <LegacyRedirect />
      <div className="container-x text-center">
        <p className="font-heading text-8xl font-medium text-accent">404</p>
        <h1 className="mt-6 text-4xl">Aradığınız sayfa bulunamadı</h1>
        <p className="mt-4 text-lg">Sayfa taşınmış veya kaldırılmış olabilir.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Ana Sayfa
          </Link>
          <Link href="/iletisim/" className="btn-outline">
            İletişim
          </Link>
        </div>
      </div>
    </section>
  );
}
