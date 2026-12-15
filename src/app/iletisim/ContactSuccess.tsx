"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { MailCheck, Phone, RotateCcw, SearchCheck, Send } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/icons";
import { site } from "@/lib/site";

type StepStatus = "done" | "current" | "upcoming";

const steps: { icon: typeof Send; title: string; text: string; status: StepStatus }[] = [
  { icon: Send, title: "Mesajınız iletildi", text: "Talebiniz ekibimize ulaştı.", status: "done" },
  { icon: SearchCheck, title: "İnceleniyor", text: "İlgili uzmanımız mesajınızı değerlendiriyor.", status: "current" },
  { icon: MailCheck, title: "Size dönüş", text: "En kısa sürede yanıtımızı iletiyoruz.", status: "upcoming" },
];

const circle: Record<StepStatus, string> = {
  done: "border-transparent bg-success text-white",
  current: "border-primary bg-surface text-primary ring-4 ring-primary/15",
  upcoming: "border-line-strong bg-surface text-muted",
};

const statusLabel: Record<StepStatus, string> = {
  done: "tamamlandı",
  current: "devam ediyor",
  upcoming: "bekliyor",
};

/** Animasyonlar için gecikme (sıralı giriş) */
const delay = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

export function ContactSuccess({
  firstName,
  email,
  onReset,
}: {
  firstName?: string;
  email?: string;
  onReset: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Form uzun olduğu için başarı kartını ortala ve odağı başlığa taşı (klavye/ekran okuyucu kullanıcıları için)
  useEffect(() => {
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={cardRef}
      role="status"
      className="card px-6 py-12 text-center sm:px-12 sm:py-14"
    >
      <div>
        {/* Animasyonlu onay işareti */}
        <div className="relative mx-auto grid size-24 place-items-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-success/20 animate-[ring_1.6s_ease-out_0.5s_2_both]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-pop-in rounded-full bg-success"
          />
          <svg viewBox="0 0 52 52" aria-hidden="true" className="relative size-12 text-white">
            <path
              d="M14 27.5 22.5 36 39 17"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="40"
              strokeDashoffset="40"
              className="animate-[draw_0.45s_ease-out_0.35s_forwards]"
            />
          </svg>
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          style={delay(250)}
          className="t-title mt-8 animate-fade-up outline-none"
        >
          Teşekkürler{firstName ? `, ${firstName}` : ""}!
        </h2>
        <p style={delay(350)} className="t-lead mx-auto mt-4 max-w-lg animate-fade-up">
          Mesajınız ekibimize ulaştı. En kısa sürede
          {email ? (
            <>
              {" "}
              <strong className="font-semibold text-ink [overflow-wrap:anywhere]">{email}</strong> adresine
            </>
          ) : (
            " size"
          )}{" "}
          dönüş yapacağız.
        </p>

        {/* Süreç adımları */}
        <div className="relative mx-auto mt-12 max-w-3xl">
          {/*
            Bağlantı rayı (masaüstü): adımların ARKASINDA tek parça çizilir, daireler üstünde kalır.
            Sütunlar eşit ve simetrik dolgulu → daire merkezleri genişliğin 1/6, 3/6 ve 5/6'sında; daire merkezi 24px (size-12).
            1→2: tamamlanan kısım (soldan sağa dolar) · 2→3: henüz başlamamış kısım (kesikli)
          */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-6 hidden sm:block">
            <span className="absolute left-1/2 h-0 w-1/3 -translate-y-1/2 border-t-2 border-dashed border-line-strong" />
            {/* translate (konum) ve transform (büyüme animasyonu) ayrı CSS özellikleri — çakışmaz */}
            <span
              style={delay(650)}
              className="absolute left-1/6 h-0.5 w-1/3 origin-left -translate-y-1/2 animate-grow-x bg-success"
            />
          </div>

          <ol className="grid gap-4 text-left sm:grid-cols-3 sm:gap-0">
            {steps.map((s, i) => (
              <li
                key={s.title}
                aria-current={s.status === "current" ? "step" : undefined}
                style={delay(500 + i * 120)}
                className="relative animate-fade-up sm:px-3 sm:text-center"
              >
                <div className="flex items-start gap-4 sm:flex-col sm:items-center sm:gap-0">
                  <span
                    className={`relative grid size-12 shrink-0 place-items-center rounded-full border-2 ${circle[s.status]}`}
                  >
                    <s.icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p
                      className={`font-medium sm:mt-4 ${s.status === "upcoming" ? "text-body" : "text-ink"}`}
                    >
                      <span className="sr-only">
                        {i + 1}. adım ({statusLabel[s.status]}):{" "}
                      </span>
                      {s.title}
                    </p>
                    <p className="mt-1 text-sm leading-6">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Acil iletişim */}
        <div style={delay(900)} className="mt-12 animate-fade-up border-t border-line pt-10">
          <p className="t-sub text-ink">Acil bir durum mu var?</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink"
            >
              <WhatsAppIcon className="size-5" />
              WhatsApp&apos;tan Yazın
            </a>
            <a href={site.phoneHref} className="btn-secondary font-mono">
              <Phone aria-hidden="true" className="size-4" />
              {site.phoneDisplay}
            </a>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-body underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Yeni bir mesaj gönder
          </button>
        </div>
      </div>
    </div>
  );
}
