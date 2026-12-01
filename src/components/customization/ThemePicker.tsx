import { Check } from "lucide-react";
import { THEME_PRESETS, activePresetId } from "@/data/themes";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { cn } from "@/lib/utils";

export function ThemePicker() {
  const theme = useSpreadsheet((s) => s.doc.theme);
  const apply = useSpreadsheet((s) => s.applyThemePreset);
  const active = activePresetId(theme);

  return (
    <div role="radiogroup" aria-label="Bộ phối màu nhanh" className="grid grid-cols-2 gap-2">
      {THEME_PRESETS.map((p) => {
        const on = p.id === active;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => apply(p.id)}
            className={cn(
              "group flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors",
              on ? "border-accent bg-accent-soft" : "border-line-strong bg-surface hover:border-faint",
            )}
          >
            <span
              className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-md border border-black/10"
              style={{ background: p.headerBackground }}
            >
              <span className="absolute inset-x-0 bottom-0 h-3" style={{ background: p.evenRowColor }} />
              {on && (
                <Check className="relative size-4" style={{ color: p.headerTextColor }} strokeWidth={3} />
              )}
            </span>
            <span className="text-[13px] leading-tight font-medium text-ink">{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}
