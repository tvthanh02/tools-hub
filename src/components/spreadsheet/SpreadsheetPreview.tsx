import { memo, type CSSProperties } from "react";
import { ChevronDown } from "lucide-react";
import type { Selection, SpreadsheetDoc } from "@/types/spreadsheet";
import {
  colWidthPx,
  fontStack,
  formatCellValue,
  isRowMerged,
  mergedText,
  PT_TO_PX,
  resolveBodyCell,
  resolveHeaderCell,
  visibleColumns,
  type ResolvedBorder,
  type ResolvedCell,
} from "@/lib/spreadsheet-styles";
import { cn } from "@/lib/utils";

const BORDER_PX = { thin: 1, medium: 2, thick: 3 } as const;

function cssBorder(b: ResolvedBorder): string {
  if (!b.style) return "1px solid transparent";
  return `${BORDER_PX[b.style]}px solid ${b.color}`;
}

function cellCss(r: ResolvedCell): CSSProperties {
  return {
    background: r.bg ?? "transparent",
    color: r.color,
    fontWeight: r.bold ? 700 : 400,
    fontStyle: r.italic ? "italic" : "normal",
    fontSize: `${Math.round(r.size * PT_TO_PX * 10) / 10}px`,
    textAlign: r.align,
    height: r.height,
    borderTop: cssBorder(r.top),
    borderRight: cssBorder(r.right),
    borderBottom: cssBorder(r.bottom),
    borderLeft: cssBorder(r.left),
    whiteSpace: r.wrap ? "normal" : "nowrap",
  };
}

interface Props {
  doc: SpreadsheetDoc;
  selection?: Selection;
  onSelectRow?: (id: string) => void;
  onSelectCol?: (id: string) => void;
  readOnly?: boolean;
}

function SpreadsheetPreviewBase({ doc, selection = null, onSelectRow, onSelectCol, readOnly }: Props) {
  const vis = visibleColumns(doc);
  const { theme } = doc;
  const interactive = !readOnly;
  const selRow = selection?.kind === "row" ? selection.id : null;
  const selCol = selection?.kind === "col" ? selection.id : null;

  const colorForFont: CSSProperties = { fontFamily: fontStack(theme.fontFamily) };
  const SEL = "var(--accent)";

  return (
    <div className="overflow-x-auto scroll-thin" style={colorForFont}>
      <table
        className="border-collapse bg-white"
        style={{
          tableLayout: "fixed",
          width: `${(interactive ? 44 : 0) + vis.reduce((s, c) => s + colWidthPx(c.width), 0)}px`,
          minWidth: "100%",
        }}
      >
        <colgroup>
          {interactive && <col style={{ width: 44 }} />}
          {vis.map((c) => (
            <col key={c.id} style={{ width: colWidthPx(c.width) }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {interactive && (
              <th className="border border-zinc-200 bg-zinc-100 p-0" aria-label="Số hàng" />
            )}
            {vis.map((c, vi) => {
              const r = resolveHeaderCell(doc, c, vi, vis.length, doc.rows.length > 0);
              const selected = selCol === c.id;
              const css = cellCss(r);
              return (
                <th
                  key={c.id}
                  scope="col"
                  className={cn("relative overflow-hidden p-0 align-middle", theme.freezeHeader && "sticky top-0 z-[1]")}
                  style={{ ...css, boxShadow: selected ? `inset 0 0 0 2px ${SEL}` : undefined }}
                >
                  {interactive ? (
                    <button
                      type="button"
                      onClick={() => onSelectCol?.(c.id)}
                      aria-pressed={selected}
                      aria-label={`Chọn cột ${c.header}`}
                      className="flex size-full min-h-[inherit] cursor-pointer items-center gap-1 px-2.5 font-[inherit] text-[length:inherit] hover:bg-white/10 focus-visible:outline-offset-[-3px]"
                      style={{ color: "inherit", textAlign: r.align, justifyContent: r.align === "center" ? "center" : r.align === "right" ? "flex-end" : "flex-start", height: r.height }}
                    >
                      <span className="truncate">{c.header}</span>
                      {theme.autoFilter && (
                        <ChevronDown aria-hidden className="ml-auto size-3.5 shrink-0 opacity-80" />
                      )}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 truncate px-2.5" style={{ height: r.height }}>
                      <span className="truncate">{c.header}</span>
                    </div>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((row, ri) => {
            const merged = isRowMerged(row) && vis.length > 1;
            const selected = selRow === row.id;
            const rowTint: CSSProperties = selected
              ? { boxShadow: `inset 0 2px 0 ${SEL}, inset 0 -2px 0 ${SEL}` }
              : {};
            const gutterH = resolveBodyCell(doc, row, vis[0], ri, 0, vis.length).height;
            return (
              <tr
                key={row.id}
                onClick={interactive ? () => onSelectRow?.(row.id) : undefined}
                className={interactive ? "cursor-pointer" : undefined}
              >
                {interactive && (
                  <td
                    className={cn("border border-zinc-200 p-0 text-center text-[11px] select-none", selected ? "font-semibold" : "text-zinc-500")}
                    style={{ height: gutterH, background: selected ? SEL : "#F4F4F5", color: selected ? "var(--accent-fg)" : undefined }}
                  >
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-label={`Chọn hàng ${ri + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRow?.(row.id);
                      }}
                      className="size-full cursor-pointer focus-visible:outline-offset-[-3px]"
                    >
                      {ri + 1}
                    </button>
                  </td>
                )}
                {merged ? (
                  (() => {
                    const r = resolveBodyCell(doc, row, vis[0], ri, 0, vis.length, { merged: true });
                    const text = mergedText(row, vis);
                    return (
                      <td
                        colSpan={vis.length}
                        className="overflow-hidden px-2.5 align-middle"
                        style={{ ...cellCss({ ...r, wrap: false }), ...rowTint, textOverflow: "ellipsis" }}
                      >
                        {text === null ? "" : String(text)}
                      </td>
                    );
                  })()
                ) : (
                  vis.map((c, vi) => {
                    const r = resolveBodyCell(doc, row, c, ri, vi, vis.length);
                    const colSelected = selCol === c.id;
                    const css = cellCss(r);
                    const text = formatCellValue(row.cells[c.id], c.dataType);
                    return (
                      <td
                        key={c.id}
                        className="overflow-hidden px-2.5 align-middle"
                        style={{
                          ...css,
                          ...rowTint,
                          textOverflow: "ellipsis",
                          backgroundImage: colSelected ? "linear-gradient(var(--sel-tint), var(--sel-tint))" : undefined,
                        }}
                      >
                        {text}
                      </td>
                    );
                  })
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const SpreadsheetPreview = memo(SpreadsheetPreviewBase);
