import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CornerDownLeft, Search, SearchX } from "lucide-react";
import { RUNTIME_LABEL, type Tool } from "@/data/tools";
import { searchTools } from "@/lib/tool-search";
import { recordRecent } from "@/lib/recent-tools";
import { cn } from "@/lib/utils";

/** Ô tìm kiếm kiểu command palette: Ctrl/⌘ K để mở, ↑ ↓ để chọn, Enter để vào công cụ. */
export function Omnibox({ tools }: { tools: Tool[] }) {
  const navigate = useNavigate();
  const uid = useId();
  const listId = `${uid}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [isMac, setIsMac] = useState(false);

  const results = useMemo(() => searchTools(tools, query), [tools, query]);

  useEffect(() => {
    setIsMac(/mac|iphone|ipad/i.test(navigator.platform));
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  function go(tool: Tool) {
    recordRecent(tool.id);
    navigate(tool.to);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (results.length) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    } else if (e.key === "Enter") {
      const t = results[active];
      if (t) {
        e.preventDefault();
        go(t);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const showList = open;

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <div
        className={cn(
          "flex h-14 items-center gap-3 rounded-2xl border bg-surface px-4 shadow-card transition-[border-color,box-shadow]",
          open ? "border-accent ring-4 ring-accent/10" : "border-line-strong hover:border-faint",
        )}
      >
        <Search aria-hidden className="size-5 shrink-0 text-faint" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && results[active] ? `${uid}-opt-${results[active].id}` : undefined}
          aria-autocomplete="list"
          aria-label="Tìm công cụ"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Bạn muốn làm gì? Thử gõ “tải video” hoặc “bảng excel”"
          autoComplete="off"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
        />
        <kbd className="hidden shrink-0 items-center gap-1 rounded-md border border-line-strong bg-surface-2 px-1.5 py-1 font-sans text-[11px] font-medium text-muted sm:inline-flex">
          {isMac ? "⌘" : "Ctrl"} K
        </kbd>
      </div>

      {showList && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-card">
          {results.length === 0 ? (
            <div className="flex items-center gap-3 px-4 py-5 text-sm text-muted">
              <SearchX className="size-4 shrink-0" />
              Chưa có công cụ nào khớp “{query.trim()}”.
            </div>
          ) : (
            <ul id={listId} role="listbox" aria-label="Kết quả tìm kiếm" className="grid gap-0.5 p-1.5">
              {results.map((t, i) => {
                const Icon = t.icon;
                const on = i === active;
                return (
                  <li
                    key={t.id}
                    id={`${uid}-opt-${t.id}`}
                    role="option"
                    aria-selected={on}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      go(t);
                    }}
                    className={cn(
                      `tone-${t.tone} flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors`,
                      on ? "bg-surface-2" : "",
                    )}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tone-soft text-tone">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-sm font-semibold text-ink">{t.name}</span>
                      <span className="truncate text-[13px] text-muted">{RUNTIME_LABEL[t.runsOn]} · {t.category}</span>
                    </span>
                    {on && <CornerDownLeft aria-hidden className="size-4 shrink-0 text-faint" />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
