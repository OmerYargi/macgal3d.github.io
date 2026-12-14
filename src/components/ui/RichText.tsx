import { Fragment } from "react";

/**
 * site.config.ts içindeki metinlerde `**kalın**` işaretini <strong> olarak gösterir.
 * Başka bir biçimlendirme desteklenmez (bilinçli olarak: içerik düzenleyen kişi HTML yazmak zorunda kalmaz).
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-bold text-heading">
            {p}
          </strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}
