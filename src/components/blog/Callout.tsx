import type { ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react";

const variants: Record<"info" | "tip" | "warning", { icon: LucideIcon; label: string; box: string; tone: string }> = {
  info: { icon: Info, label: "Bilgi", box: "border-line bg-surface", tone: "text-ink" },
  tip: { icon: Lightbulb, label: "İpucu", box: "border-transparent bg-primary-soft", tone: "text-primary-dark" },
  warning: { icon: TriangleAlert, label: "Dikkat", box: "border-alert/30 bg-surface", tone: "text-alert" },
};

/** Yazı içi vurgu kutusu — MDX'te: <Callout type="tip" title="...">metin</Callout> */
export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: keyof typeof variants;
  title?: string;
  children: ReactNode;
}) {
  const v = variants[type];
  return (
    <aside className={`callout my-8 flex gap-4 rounded-card border p-5 text-[0.9375rem] leading-7 text-ink sm:p-6 ${v.box}`}>
      <v.icon aria-hidden="true" className={`mt-1 size-5 shrink-0 ${v.tone}`} />
      <div className="min-w-0">
        <p className={`!mt-0 !mb-1 font-medium ${v.tone}`}>{title ?? v.label}</p>
        {children}
      </div>
    </aside>
  );
}
