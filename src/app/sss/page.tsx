import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Faq } from "@/components/ui/Faq";
import { WhatsAppIcon } from "@/components/layout/icons";
import { faq } from "@/content/faq";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description:
    "MOBVEND ödeme terminalleri, sertifikalar, entegrasyon, uzaktan yönetim, kurulum süresi ve teknik destek hakkında sıkça sorulan sorular ve cevapları.",
  alternates: { canonical: "/sss/" },
};

export default function FaqPage() {
  return (
    <>
      <PageHero title="Sıkça Sorulan Sorular" crumb="SSS" />

      <section className="section-y">
        <div className="container-x grid gap-x-8 gap-y-12 lg:grid-cols-12">
          {/* Sol: tanıtım + iletişim kartı (masaüstünde sabit kalır) */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="t-label text-primary">{faq.length} soru</p>
            <h2 className="t-title mt-4">Merak ettikleriniz, tek yerde</h2>
            <p className="mt-5 max-w-[30rem] leading-7">
              MOBVEND ödeme terminalleri, telemetri platformu, kurulum ve teknik destek hakkında en çok sorulan soruları
              cevapladık.
            </p>

            <AskCard className="mt-10 hidden lg:block" />
          </aside>

          {/* Sağ: sorular — FAQPage yapısal verisi yalnızca bu sayfada basılır */}
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq />
            <AskCard className="mt-12 lg:hidden" />
          </div>
        </div>
      </section>
    </>
  );
}

const contactLink = "flex items-center gap-3 border-b border-line py-3 text-ink transition-colors hover:text-primary";

/** "Cevabı bulamadınız mı?" iletişim kartı — masaüstünde sol sütunda sabit, mobilde soruların altında */
function AskCard({ className = "" }: { className?: string }) {
  return (
    <div className={`card p-6 sm:p-7 ${className}`}>
      <p className="t-sub text-ink">Sorunuzun cevabını bulamadınız mı?</p>
      <p className="mt-2 text-sm leading-6">Ekibimize doğrudan ulaşın, size yardımcı olalım.</p>
      <Link href="/iletisim/" className="btn-primary mt-6 w-full">
        Sorunuzu İletin <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
      <ul className="mt-6 border-t border-line text-sm">
        <li>
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className={contactLink}>
            <WhatsAppIcon className="size-4 shrink-0" />
            WhatsApp&apos;tan yazın
          </a>
        </li>
        <li>
          <a href={site.phoneHref} className={`${contactLink} font-mono`}>
            <Phone aria-hidden="true" className="size-4 shrink-0" />
            {site.phoneDisplay}
          </a>
        </li>
        <li>
          <a href={`mailto:${site.email}`} className={`${contactLink} border-b-0 pb-0 font-mono`}>
            <Mail aria-hidden="true" className="size-4 shrink-0" />
            {site.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
