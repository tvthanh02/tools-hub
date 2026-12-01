import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Search, SearchX, ShieldCheck, Zap } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Logo } from "@/components/layout/Logo";
import { Reveal } from "@/components/layout/Reveal";
import { ToolCard } from "@/components/layout/ToolCard";
import { ToolShowcase } from "@/components/layout/ToolShowcase";
import { SHOW_TOOL_FILTERS, TOOLS, TOOL_CATEGORIES, type ToolCategory } from "@/data/tools";
import { cn } from "@/lib/utils";

type Filter = "all" | ToolCategory;

const PERKS = [
  { icon: Zap, text: "Chạy ngay trên trình duyệt" },
  { icon: BadgeCheck, text: "Miễn phí, không cần tài khoản" },
  { icon: ShieldCheck, text: "Dữ liệu không rời khỏi máy bạn" },
];

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
}

export default function HomePage() {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    document.title = "Tool Hubs - Công cụ tiện ích trực tuyến";
  }, []);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return TOOLS.filter(
      (t) =>
        (filter === "all" || t.category === filter) &&
        (!q || normalize(`${t.name} ${t.description} ${t.category}`).includes(q)),
    );
  }, [query, filter]);

  const showcase = results.filter((t) => t.showcaseTemplateId);
  const regular = results.filter((t) => !t.showcaseTemplateId);

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      {/* Ánh sáng nền: cùng một màu nhấn, rất nhẹ */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[42rem] bg-[radial-gradient(55%_60%_at_15%_0%,var(--accent-soft),transparent_70%),radial-gradient(40%_50%_at_95%_8%,var(--accent-soft),transparent_70%)]"
      />

      <div className="relative">
        <AppHeader />

        <main className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
          <div className="grid max-w-4xl gap-6">
            <motion.h1
              {...rise(0)}
              className="text-4xl leading-[1.1] font-semibold tracking-tight text-ink sm:text-6xl"
            >
              Công cụ tiện ích cho công việc <span className="text-accent">hằng ngày</span>
            </motion.h1>
            <motion.p {...rise(0.08)} className="max-w-[52ch] text-base leading-relaxed text-muted sm:text-lg">
              Mỗi công cụ làm một việc và làm thật gọn. Mở lên là dùng được ngay.
            </motion.p>
            <motion.ul {...rise(0.16)} className="flex flex-wrap gap-x-6 gap-y-3 pt-1">
              {PERKS.map((p) => (
                <li key={p.text} className="flex items-center gap-2 text-sm font-medium text-ink">
                  <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent">
                    <p.icon className="size-3.5" />
                  </span>
                  {p.text}
                </li>
              ))}
            </motion.ul>
          </div>

          <div id="cong-cu" className="mt-14 grid scroll-mt-24 gap-6 sm:mt-20">
            {SHOW_TOOL_FILTERS && (
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div role="radiogroup" aria-label="Lọc theo nhóm công cụ" className="flex flex-wrap gap-2">
                  {(["all", ...TOOL_CATEGORIES] as Filter[]).map((c) => {
                    const on = filter === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setFilter(c)}
                        className={cn(
                          "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
                          on
                            ? "border-accent bg-accent text-accent-fg"
                            : "border-line-strong bg-surface text-muted hover:border-faint hover:text-ink",
                        )}
                      >
                        {c === "all" ? "Tất cả" : c}
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full lg:max-w-xs">
                  <label htmlFor="tool-search" className="sr-only">
                    Tìm công cụ
                  </label>
                  <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
                  <input
                    id="tool-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm công cụ"
                    className="h-10 w-full rounded-lg border border-line-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-faint transition-colors hover:border-faint focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
                  />
                </div>
              </div>
            )}

            {results.length === 0 ? (
              <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line-strong px-6 py-16 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-muted">
                  <SearchX className="size-5" />
                </span>
                <p className="text-sm font-semibold text-ink">Không tìm thấy công cụ phù hợp</p>
                <p className="text-[13px] text-muted">Thử từ khóa khác hoặc chọn lại nhóm công cụ.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="mt-1 h-9 rounded-lg border border-line-strong px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <>
                {showcase.map((t) => (
                  <Reveal key={t.id}>
                    <ToolShowcase tool={t} />
                  </Reveal>
                ))}
                {regular.length > 0 && (
                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {regular.map((t, i) => (
                      <li key={t.id}>
                        <Reveal delay={Math.min(i, 5) * 0.04} className="h-full">
                          <ToolCard tool={t} />
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </main>

        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
            <Logo />
            <p className="text-[13px] text-muted">Mọi công cụ xử lý dữ liệu ngay trên trình duyệt của bạn.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
