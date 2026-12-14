import type { ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react";

const variants: Record<"info" | "tip" | "warning", { icon: LucideIcon; label: string; box: string; tone: string }> = {
  info: { icon: Info, label: "Bilgi", box: "border-blue/25 bg-blue/[0.06]", tone: "text-blue" },
  tip: { icon: Lightbulb, label: "İpucu", box: "border-accent/25 bg-accent/[0.06]", tone: "text-accent" },
  warning: { icon: TriangleAlert, label: "Dikkat", box: "border-primary/25 bg-primary/[0.05]", tone: "text-primary" },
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
    <aside className={`callout my-8 flex gap-4 rounded-2xl border p-5 sm:p-6 ${v.box}`}>
      <v.icon aria-hidden="true" className={`mt-1 size-5 shrink-0 ${v.tone}`} />
      <div className="min-w-0">
        <p className={`!mt-0 !mb-1 font-heading font-medium ${v.tone}`}>{title ?? v.label}</p>
        {children}
      </div>
    </aside>
  );
}
