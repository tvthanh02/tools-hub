import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Globe, Laptop, Play, Sparkles } from "lucide-react";
import { RUNTIME_LABEL, type Tool } from "@/data/tools";
import { getTemplate, templateToDoc } from "@/data/templates";
import { THEME_PRESETS } from "@/data/themes";
import { SpreadsheetPreview } from "@/components/spreadsheet/SpreadsheetPreview";
import { recordRecent } from "@/lib/recent-tools";
import { cn } from "@/lib/utils";

/* ---------- Khung card dùng chung ---------- */

function spotlight(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function RuntimeBadge({ tool }: { tool: Tool }) {
  const Icon = tool.runsOn === "browser" ? Laptop : Globe;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-muted">
      <Icon className="size-3" /> {RUNTIME_LABEL[tool.runsOn]}
    </span>
  );
}

/**
 * Cả card là một vùng bấm được nhờ link kéo giãn (after:inset-0), nên bên trong vẫn đặt được
 * nút riêng (z-10) mà không bị lồng phần tử tương tác trong thẻ <a>.
 */
function BentoCard({ tool, large = false, children }: { tool: Tool; large?: boolean; children?: ReactNode }) {
  const Icon = tool.icon;
  return (
    <article
      onMouseMove={spotlight}
      className={cn(
        `tone-${tool.tone} spotlight group flex flex-col gap-6 overflow-hidden rounded-3xl border border-line-strong bg-surface p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-tone hover:shadow-card sm:p-8`,
        large && "lg:col-span-2 lg:row-span-2",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-tone-soft text-tone">
          <Icon className="size-6" />
        </span>
        <RuntimeBadge tool={tool} />
      </div>

      <div className="grid gap-2">
        <p className="text-[13px] font-medium text-tone">{tool.category}</p>
        <h3 className={cn("font-semibold tracking-tight text-ink", large ? "text-3xl sm:text-4xl" : "text-xl")}>
          <Link
            to={tool.to}
            onClick={() => recordRecent(tool.id)}
            className="rounded-lg after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {tool.name}
          </Link>
        </h3>
        <p className={cn("leading-relaxed text-muted", large ? "max-w-[48ch] text-base" : "text-sm")}>{tool.description}</p>
      </div>

      {large && tool.highlights && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {tool.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm text-ink">
              <span className="grid size-5 place-items-center rounded-full bg-tone-soft text-tone">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {h}
            </li>
          ))}
        </ul>
      )}

      {children}

      <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-tone">
        Mở công cụ
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </article>
  );
}

/* ---------- Hình minh họa riêng từng công cụ ---------- */

/** Dùng chính component xem trước của công cụ, tự đổi bộ màu để người xem thấy khả năng tùy chỉnh. */
function ExcelArt() {
  const reduce = useReducedMotion();
  const base = useMemo(() => {
    const t = getTemplate("employee");
    if (!t) return null;
    const d = templateToDoc(t);
    d.columns = d.columns.map((c) => (["email", "chucvu", "phongban"].includes(c.id) ? { ...c, hidden: true } : c));
    return d;
  }, []);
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
  if (!doc) return null;

  return (
    <div className="grid gap-4">
      <div className="pointer-events-none max-h-56 overflow-hidden rounded-2xl border border-line-strong bg-white shadow-card [mask-image:linear-gradient(to_bottom,#000_70%,transparent)]">
        <SpreadsheetPreview doc={doc} readOnly />
      </div>
      <div className="relative z-10 flex flex-wrap items-center gap-3">
        <span className="text-[13px] font-medium text-muted">Thử bộ màu</span>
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
                  "grid size-7 place-items-center rounded-full border-2 transition-transform active:scale-90",
                  on ? "border-ink" : "border-line-strong hover:scale-110",
                )}
                style={{ background: p.headerBackground, boxShadow: "inset 0 0 0 2px var(--surface)" }}
              >
                {on && <Check className="size-3" style={{ color: p.headerTextColor }} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
        <span className="text-[13px] text-muted">{preset.name}</span>
      </div>
    </div>
  );
}

function DownloadArt() {
  return (
    <div aria-hidden className="flex items-center gap-4 rounded-2xl bg-tone-soft p-4">
      <div className="relative grid aspect-[9/14] w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-tone to-ink">
        <Play className="size-4 fill-white text-white" />
      </div>
      <div className="grid min-w-0 flex-1 gap-2.5">
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-tone">
          <Check className="size-3" strokeWidth={3} /> Không logo
        </span>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface">
          <div className="animate-bar-fill h-full rounded-full bg-tone motion-reduce:w-3/4 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}

const ART = { excel: ExcelArt, download: DownloadArt } as const;

/* ---------- Lưới bento ---------- */

export function ToolBento({ tools }: { tools: Tool[] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-3 lg:gap-5">
      {tools.map((t, i) => {
        const Art = ART[t.art];
        return (
          <li key={t.id} className={cn("flex", i === 0 && "lg:col-span-2 lg:row-span-2")}>
            <div className="flex-1 [&>article]:h-full">
              <BentoCard tool={t} large={i === 0}>
                <Art />
              </BentoCard>
            </div>
          </li>
        );
      })}
      <li className="flex">
        <div className="grid flex-1 content-center justify-items-start gap-3 rounded-3xl border border-dashed border-line-strong p-6 sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-muted">
            <Sparkles className="size-6" />
          </span>
          <h3 className="text-xl font-semibold tracking-tight text-ink">Còn nhiều công cụ nữa</h3>
          <p className="text-sm leading-relaxed text-muted">Danh sách này sẽ dài thêm theo thời gian. Mỗi công cụ làm một việc và làm thật gọn.</p>
        </div>
      </li>
    </ul>
  );
}
