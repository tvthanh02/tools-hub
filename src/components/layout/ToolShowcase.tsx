import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import type { Tool } from "@/data/tools";
import { getTemplate, templateToDoc } from "@/data/templates";
import { THEME_PRESETS } from "@/data/themes";
import { SpreadsheetPreview } from "@/components/spreadsheet/SpreadsheetPreview";
import { cn } from "@/lib/utils";

/** Thẻ giới thiệu nổi bật: dùng chính component xem trước của công cụ, tự đổi bộ màu. */
export function ToolShowcase({ tool }: { tool: Tool }) {
  const reduce = useReducedMotion();
  const Icon = tool.icon;
  const base = useMemo(() => {
    const t = getTemplate(tool.showcaseTemplateId);
    if (!t) return null;
    const d = templateToDoc(t);
    d.columns = d.columns.map((c) => (["email", "chucvu", "phongban"].includes(c.id) ? { ...c, hidden: true } : c));
    return d;
  }, [tool.showcaseTemplateId]);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (reduce || !auto) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % THEME_PRESETS.length), 3200);
    return () => clearInterval(t);
  }, [reduce, auto]);

  const preset = THEME_PRESETS[index];
  const doc = useMemo(
    () =>
      base && {
        ...base,
        theme: {
          ...base.theme,
          headerBackground: preset.headerBackground,
          headerTextColor: preset.headerTextColor,
          oddRowColor: preset.oddRowColor,
          evenRowColor: preset.evenRowColor,
        },
      },
    [base, preset],
  );

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-card">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-[28rem] rounded-full bg-accent-soft opacity-80 blur-3xl"
      />
      <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div className="grid content-center gap-6">
          <span className="grid size-12 place-items-center rounded-xl bg-accent text-accent-fg shadow-sm">
            <Icon className="size-6" />
          </span>
          <div className="grid gap-3">
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{tool.name}</h2>
            <p className="max-w-[46ch] text-base leading-relaxed text-muted">{tool.description}</p>
          </div>
          {tool.highlights && (
            <ul className="grid gap-2.5">
              {tool.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 text-sm text-ink">
                  <span className="grid size-5 place-items-center rounded-full bg-accent-soft text-accent">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          )}
          <div>
            <Link
              to={tool.to}
              className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-lg bg-accent px-6 text-[15px] font-medium text-accent-fg shadow-sm transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]"
            >
              Mở công cụ <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {doc && (
          <div className="grid min-w-0 gap-4">
            <div className="overflow-hidden rounded-xl border border-line-strong bg-white shadow-card">
              <SpreadsheetPreview doc={doc} readOnly />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[13px] font-medium text-muted">Thử bộ màu:</span>
              <div role="radiogroup" aria-label="Chọn bộ màu để xem thử" className="flex flex-wrap gap-2">
                {THEME_PRESETS.map((p, i) => {
                  const on = i === index;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={p.name}
                      title={p.name}
                      onClick={() => {
                        setAuto(false);
                        setIndex(i);
                      }}
                      className={cn(
                        "grid size-8 place-items-center rounded-full border-2 transition-transform active:scale-90",
                        on ? "border-ink" : "border-line-strong hover:scale-110",
                      )}
                      style={{ background: p.headerBackground, boxShadow: "inset 0 0 0 2px var(--surface)" }}
                    >
                      {on && <Check className="size-3.5" style={{ color: p.headerTextColor }} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
              <span className="text-[13px] text-muted">{preset.name}</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
