import type { ReactNode } from "react";

/** Panel başlığı: büyük sayfa adı + (varsa) kısa açıklama. Eski iç sayfa başlığının karşılığı. */
export function PanelHead({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <header className="panel-head">
      <div className="container-x">
        <h2 className="panel-title">{title}</h2>
        {lead && <p className="t-lead mt-6 max-w-[40rem]">{lead}</p>}
      </div>
    </header>
  );
}

/** Bölüm başlığı + açıklama (panellerde ortak): başlık solda, açıklama sağ sütunda */
export function PanelSectionHead({ title, text }: { title: ReactNode; text?: string }) {
  return (
    <div className="grid gap-x-8 gap-y-5 lg:grid-cols-12">
      <h3 className="t-title lg:col-span-6">{title}</h3>
      {text && <p className="t-lead max-w-[38rem] lg:col-span-5 lg:col-start-8">{text}</p>}
    </div>
  );
}
