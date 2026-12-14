import type { ReactNode } from "react";

/** Ortalanmış bölüm başlığı + açıklama (anasayfa ve iç sayfalarda ortak) */
export function SectionHead({ title, text, className = "" }: { title: ReactNode; text?: string; className?: string }) {
  return (
    <div className={`mx-auto max-w-3xl text-center ${className}`}>
      <h2 className="section-title">{title}</h2>
      {text && <p className="mx-auto mt-6 max-w-2xl text-lg leading-8">{text}</p>}
    </div>
  );
}

