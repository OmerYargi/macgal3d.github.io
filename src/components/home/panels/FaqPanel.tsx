import { ArrowRight, Mail, Phone } from "lucide-react";
import { Faq } from "@/components/ui/Faq";
import { WhatsAppIcon } from "@/components/layout/icons";
import { faq, faqPage, site } from "@/content/site.config";
import { PanelHead } from "./PanelHead";

const p = faqPage;
const contactLink = "flex items-center gap-3 border-b border-line py-3 text-ink transition-colors hover:text-primary";

/** SSS paneli (eski /sss/ sayfası). Sorular site.config.ts → faq; FAQPage yapısal verisi <Faq/> içinde basılır. */
export function FaqPanel() {
  return (
    <>
      <PanelHead title={p.title} />

      <section className="section-y">
        <div className="container-x grid gap-x-8 gap-y-12 lg:grid-cols-12">
          {/* Sol: tanıtım + iletişim kartı (masaüstünde sabit kalır) */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="t-label text-primary">
              {faq.length} {p.countSuffix}
            </p>
            <h3 className="t-title mt-4">{p.introTitle}</h3>
            <p className="mt-5 max-w-[30rem] leading-7">{p.introText}</p>
            <AskCard className="mt-10 hidden lg:block" />
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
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
    <div className={`card p-6 sm:p-7 ${className}`}>
      <p className="t-sub text-ink">{p.askTitle}</p>
      <p className="mt-2 text-sm leading-6">{p.askText}</p>
      <a href={p.askCta.href} className="cine-btn cine-btn-primary mt-6 w-full justify-center">
        {p.askCta.label} <ArrowRight aria-hidden="true" className="size-4" />
      </a>
      <ul className="mt-6 border-t border-line text-sm">
        <li>
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className={contactLink}>
            <WhatsAppIcon className="size-4 shrink-0" />
            {p.whatsappLabel}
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
