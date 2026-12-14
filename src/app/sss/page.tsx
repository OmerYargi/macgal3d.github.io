import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircleQuestion, Phone } from "lucide-react";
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

      <section className="py-24 lg:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
          {/* Sol: tanıtım + iletişim kartı (masaüstünde sabit kalır) */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 font-heading text-sm font-medium text-accent">
              <MessageCircleQuestion aria-hidden="true" className="size-4" />
              {faq.length} soru
            </span>
            <h2 className="mt-5 text-3xl leading-tight sm:text-4xl">Merak ettikleriniz, tek yerde</h2>
            <p className="mt-5 leading-7">
              MOBVEND ödeme terminalleri, telemetri platformu, kurulum ve teknik destek hakkında en çok sorulan soruları
              cevapladık.
            </p>

            <AskCard className="mt-10 hidden lg:block" />
          </aside>

          {/* Sağ: sorular — FAQPage yapısal verisi yalnızca bu sayfada basılır */}
          <div className="lg:-mt-5">
            <Faq />
            <AskCard className="mt-12 lg:hidden" />
          </div>
        </div>
      </section>
    </>
  );
}

/** "Cevabı bulamadınız mı?" iletişim kartı — masaüstünde sol sütunda sabit, mobilde soruların altında */
function AskCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-[20px] border border-line bg-soft p-7 ${className}`}>
      <p className="font-heading text-xl text-heading">Sorunuzun cevabını bulamadınız mı?</p>
      <p className="mt-2 text-sm leading-6">Ekibimize doğrudan ulaşın, size yardımcı olalım.</p>
      <Link href="/iletisim/" className="btn-primary mt-6 w-full">
        Sorunuzu İletin <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
      <ul className="mt-6 space-y-3 text-sm">
        <li>
          <a
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-heading transition-colors hover:text-primary"
          >
            <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
            WhatsApp&apos;tan yazın
          </a>
        </li>
        <li>
          <a href={site.phoneHref} className="flex items-center gap-3 text-heading transition-colors hover:text-primary">
            <Phone aria-hidden="true" className="size-5 shrink-0 text-blue" />
            {site.phoneDisplay}
          </a>
        </li>
        <li>
          <a
            href={`mailto:${site.email}`}
            className="flex items-center gap-3 text-heading transition-colors hover:text-primary"
          >
            <Mail aria-hidden="true" className="size-5 shrink-0 text-accent" />
            {site.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
