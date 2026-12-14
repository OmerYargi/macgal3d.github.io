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
    <div className="space-y-3">
      {faq.map((item, i) => (
        <details
          key={item.q}
          name="faq"
          open={i === 0}
          className="faq-item group relative overflow-hidden rounded-2xl border border-line bg-white transition-[border-color,box-shadow] duration-300 hover:border-accent/35 open:border-accent/25 open:shadow-[0_18px_45px_-22px_rgb(45_57_88/0.35)]"
        >
          {/* açık sorunun sol vurgu şeridi */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-gradient-to-b from-blue via-accent to-primary transition-transform duration-500 group-open:scale-y-100"
          />

          <summary className="flex cursor-pointer list-none items-start gap-3 rounded-2xl px-4 py-5 outline-none sm:gap-6 sm:px-7 sm:py-6 [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2">
            <span
              aria-hidden="true"
              className="mt-0.5 w-6 shrink-0 font-heading text-sm font-semibold tracking-wider text-body/60 tabular-nums transition-colors group-open:text-accent sm:text-base"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="flex-1 font-heading text-[17px] leading-snug font-medium text-heading sm:text-lg">
              {item.q}
            </span>
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full sm:size-9 bg-soft text-heading ring-1 ring-line transition-all duration-300 group-hover:ring-accent/40 group-open:rotate-45 group-open:bg-accent group-open:text-white group-open:ring-accent"
            >
              <Plus className="size-4" />
            </span>
          </summary>

          <div className="px-4 pb-6 sm:pr-20 sm:pb-7 sm:pl-[5.25rem]">
            <div className="border-t border-line pt-5">
              <p className="leading-7 text-body">
                {item.a.startsWith("MOBVEND") ? (
                  <>
                    <strong className="font-semibold text-heading">MOBVEND</strong>
                    {item.a.slice("MOBVEND".length)}
                  </>
                ) : (
                  item.a
                )}
              </p>
            </div>
          </div>
        </details>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  );
}
