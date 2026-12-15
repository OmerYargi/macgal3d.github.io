import { Plus } from "lucide-react";
import { faq } from "@/content/faq";

/**
 * SSS akordeonu — native <details> (JS gerektirmez, klavye/ekran okuyucu uyumlu, Google cevapları okuyabilir).
 * name="faq" → aynı anda tek soru açık. Açılma animasyonu globals.css'teki `.faq-item` kuralında
 * (::details-content + interpolate-size); desteklemeyen tarayıcılarda anında açılır.
 * FAQPage yapısal verisi burada basılır — bileşen yalnızca /sss/ sayfasında kullanılmalı.
 */
export function Faq() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="border-b border-line-strong">
      {faq.map((item, i) => (
        <details key={item.q} name="faq" open={i === 0} className="faq-item group border-t border-line-strong">
          <summary className="flex list-none items-start justify-between gap-6 py-6 sm:py-7 [&::-webkit-details-marker]:hidden">
            <span className="t-sub text-ink transition-colors group-hover:text-primary">{item.q}</span>
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-7 shrink-0 place-items-center text-ink transition-transform duration-300 group-open:rotate-45"
            >
              <Plus className="size-5" strokeWidth={1.6} />
            </span>
          </summary>
          <p className="max-w-[68ch] pr-10 pb-8 leading-7">
            {item.a.startsWith("MOBVEND") ? (
              <>
                <strong className="font-semibold text-ink">MOBVEND</strong>
                {item.a.slice("MOBVEND".length)}
              </>
            ) : (
              item.a
            )}
          </p>
        </details>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  );
}
