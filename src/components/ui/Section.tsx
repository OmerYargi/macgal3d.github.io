import type { ReactNode } from "react";

/**
 * Bölüm başlığı + açıklama (iç sayfalarda ortak). Sola dayalıdır; geniş ekranda başlık solda,
 * açıklama sağ sütunda durur ve altlarındaki içerik aynı 12 sütunluk ızgaraya oturur.
 */
export function SectionHead({ title, text, className = "" }: { title: ReactNode; text?: string; className?: string }) {
  return (
    <div className={`grid gap-x-8 gap-y-5 lg:grid-cols-12 ${className}`}>
      <h2 className="t-title lg:col-span-6">{title}</h2>
      {text && <p className="t-lead max-w-[38rem] lg:col-span-5 lg:col-start-8">{text}</p>}
    </div>
  );
}
