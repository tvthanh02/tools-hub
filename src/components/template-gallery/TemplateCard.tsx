import { ArrowRight } from "lucide-react";
import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { SpreadsheetPreview } from "@/components/spreadsheet/SpreadsheetPreview";
import { Button } from "@/components/ui/controls";

export function TemplateThumb({ template, height = 168 }: { template: SpreadsheetTemplate; height?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none relative overflow-hidden rounded-xl border border-line bg-white"
      style={{ height }}
    >
      <div className="origin-top-left" style={{ transform: "scale(0.62)", width: "161%" }}>
        <SpreadsheetPreview doc={template} readOnly />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

export function TemplateCard({ template, onUse }: { template: SpreadsheetTemplate; onUse: (id: string) => void }) {
  return (
    <article className="group flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card">
      <TemplateThumb template={template} />
      <div className="grid flex-1 content-start gap-1.5 px-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold tracking-tight text-ink">{template.name}</h3>
          <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-[11.5px] font-medium text-muted">{template.category}</span>
        </div>
        <p className="text-[13.5px] leading-relaxed text-muted">{template.description}</p>
      </div>
      <Button variant="secondary" className="w-full group-hover:border-accent group-hover:text-accent" onClick={() => onUse(template.id)}>
        Sử dụng mẫu <ArrowRight className="size-4" />
      </Button>
    </article>
  );
}
