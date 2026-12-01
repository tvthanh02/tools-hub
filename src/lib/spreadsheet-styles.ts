import type {
  BorderStyle,
  CellAlignment,
  CellValue,
  ColumnDataType,
  ColumnDefinition,
  RowStyle,
  RowType,
  SpreadsheetDoc,
  SpreadsheetRow,
} from "@/types/spreadsheet";

/**
 * Nguồn style duy nhất cho preview và export XLSX.
 * Thứ tự ưu tiên: style hàng > style cột > theme.
 */

export const GRID_COLOR = "#CBD5E1";
export const OUTER_COLOR = "#334155";
export const ROW_BORDER_COLOR = "#334155";

export const ROW_TYPE_LABELS: Record<RowType, string> = {
  normal: "Hàng dữ liệu",
  title: "Tiêu đề lớn",
  section: "Tiêu đề nhóm",
  summary: "Hàng tổng kết",
  highlight: "Hàng nổi bật",
  note: "Hàng ghi chú",
};

export const ROW_TYPE_HINTS: Record<RowType, string> = {
  normal: "Hàng bình thường, theo kiểu của bảng.",
  title: "Tiêu đề báo cáo, gộp ô toàn hàng.",
  section: "Phân chia các nhóm dữ liệu.",
  summary: "Tổng số, tổng tiền, kết quả.",
  highlight: "Nhấn mạnh thông tin quan trọng.",
  note: "Hướng dẫn hoặc ghi chú.",
};

export const ROW_TYPES: RowType[] = ["normal", "title", "section", "summary", "highlight", "note"];

export interface RowTypeDefault {
  style?: RowStyle;
  text?: string;
}

/** Style và nội dung mặc định khi chọn một loại hàng. */
export const ROW_TYPE_DEFAULTS: Record<RowType, RowTypeDefault> = {
  normal: {},
  title: {
    text: "Tiêu đề báo cáo",
    style: { bold: true, fontSize: 16, alignment: "left", height: 40, mergeAcross: true, backgroundColor: "#FFFFFF", textColor: "#18181B", borderStyle: "none" },
  },
  section: {
    text: "Tên nhóm",
    style: { bold: true, backgroundColor: "#E4E4E7", textColor: "#18181B", mergeAcross: true, alignment: "left" },
  },
  summary: {
    text: "Tổng cộng",
    style: { bold: true, backgroundColor: "#F4F4F5", textColor: "#18181B", borderStyle: "medium" },
  },
  highlight: {
    style: { bold: true, backgroundColor: "#FEF3C7", textColor: "#78350F" },
  },
  note: {
    text: "Ghi chú: nhập nội dung hướng dẫn tại đây.",
    style: { italic: true, textColor: "#52525B", mergeAcross: true, alignment: "left", backgroundColor: "#FFFFFF" },
  },
};

export interface ResolvedBorder {
  style: Exclude<BorderStyle, "none"> | null;
  color: string;
}

export interface ResolvedCell {
  bg: string | null;
  color: string;
  bold: boolean;
  italic: boolean;
  /** Cỡ chữ (pt). */
  size: number;
  align: CellAlignment;
  wrap: boolean;
  font: string;
  /** Chiều cao (px). */
  height: number;
  top: ResolvedBorder;
  right: ResolvedBorder;
  bottom: ResolvedBorder;
  left: ResolvedBorder;
}

const NO_BORDER: ResolvedBorder = { style: null, color: GRID_COLOR };

export function visibleColumns(doc: SpreadsheetDoc): ColumnDefinition[] {
  return doc.columns.filter((c) => !c.hidden);
}

export function defaultAlignment(type: ColumnDataType): CellAlignment {
  if (type === "number" || type === "currency" || type === "percentage") return "right";
  if (type === "date") return "center";
  return "left";
}

function toBorder(style: BorderStyle | undefined, color: string): ResolvedBorder {
  if (!style || style === "none") return { style: null, color };
  return { style, color };
}

interface BorderCtx {
  doc: SpreadsheetDoc;
  rowStyle?: RowStyle;
  isFirstRow: boolean;
  isLastRow: boolean;
  isFirstCol: boolean;
  isLastCol: boolean;
}

function resolveBorders(ctx: BorderCtx) {
  const { doc, rowStyle, isFirstRow, isLastRow, isFirstCol, isLastCol } = ctx;
  const base: ResolvedBorder = doc.theme.borders ? { style: "thin", color: GRID_COLOR } : NO_BORDER;
  let top = base;
  let bottom = base;
  const left = base;
  const right = base;

  if (rowStyle?.borderStyle) {
    const rb = toBorder(rowStyle.borderStyle, ROW_BORDER_COLOR);
    top = rb;
    bottom = rb;
  }

  const outer: ResolvedBorder = { style: "medium", color: OUTER_COLOR };
  if (doc.theme.outerBorder) {
    return {
      top: isFirstRow ? outer : top,
      bottom: isLastRow ? outer : bottom,
      left: isFirstCol ? outer : left,
      right: isLastCol ? outer : right,
    };
  }
  return { top, bottom, left, right };
}

export function resolveHeaderCell(
  doc: SpreadsheetDoc,
  col: ColumnDefinition,
  visIndex: number,
  visCount: number,
  hasRows: boolean,
): ResolvedCell {
  const t = doc.theme;
  const borders = resolveBorders({
    doc,
    isFirstRow: true,
    isLastRow: !hasRows,
    isFirstCol: visIndex === 0,
    isLastCol: visIndex === visCount - 1,
  });
  return {
    bg: t.headerBackground,
    color: t.headerTextColor,
    bold: t.boldHeader,
    italic: false,
    size: t.fontSize,
    align: col.style?.alignment ?? defaultAlignment(col.dataType),
    wrap: false,
    font: t.fontFamily,
    height: Math.round(t.defaultRowHeight * 1.15),
    ...borders,
  };
}

export function resolveBodyCell(
  doc: SpreadsheetDoc,
  row: SpreadsheetRow,
  col: ColumnDefinition,
  rowIndex: number,
  visIndex: number,
  visCount: number,
  opts: { merged?: boolean } = {},
): ResolvedCell {
  const t = doc.theme;
  const rs = row.style;
  const cs = col.style;
  const alt = t.alternateRows ? (rowIndex % 2 === 0 ? t.oddRowColor : t.evenRowColor) : null;
  const bg = rs?.backgroundColor ?? cs?.backgroundColor ?? alt ?? null;
  const borders = resolveBorders({
    doc,
    rowStyle: rs,
    isFirstRow: false,
    isLastRow: rowIndex === doc.rows.length - 1,
    isFirstCol: visIndex === 0,
    isLastCol: opts.merged ? true : visIndex === visCount - 1,
  });
  return {
    bg,
    color: rs?.textColor ?? cs?.textColor ?? "#18181B",
    bold: rs?.bold ?? cs?.bold ?? false,
    italic: rs?.italic ?? false,
    size: rs?.fontSize ?? t.fontSize,
    align: rs?.alignment ?? cs?.alignment ?? defaultAlignment(col.dataType),
    wrap: cs?.wrapText ?? false,
    font: t.fontFamily,
    height: rs?.height ?? t.defaultRowHeight,
    ...borders,
  };
}

/** Văn bản hiển thị của một ô gộp: lấy ô có nội dung đầu tiên trong các cột đang hiện. */
export function mergedText(row: SpreadsheetRow, cols: ColumnDefinition[]): CellValue {
  for (const c of cols) {
    const v = row.cells[c.id];
    if (v !== null && v !== undefined && v !== "") return v;
  }
  return null;
}

/** Số ô có nội dung trong các cột đang hiện. */
export function filledCellCount(row: SpreadsheetRow, cols: ColumnDefinition[]): number {
  return cols.filter((c) => {
    const v = row.cells[c.id];
    return v !== null && v !== undefined && v !== "";
  }).length;
}

export function isRowMerged(row: SpreadsheetRow): boolean {
  return !!row.style?.mergeAcross && row.type !== "normal";
}

export const CURRENCY_FORMAT = '#,##0 "₫"';

export function excelNumFmt(type: ColumnDataType): string | undefined {
  switch (type) {
    case "number":
      return "#,##0.##";
    case "currency":
      return CURRENCY_FORMAT;
    case "percentage":
      return "0%";
    case "date":
      return "dd/mm/yyyy";
    default:
      return undefined;
  }
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(v: string): Date | null {
  const m = ISO_DATE.exec(v.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatCellValue(value: CellValue | undefined, type: ColumnDataType): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  switch (type) {
    case "number":
    case "currency":
    case "percentage": {
      const n = typeof value === "number" ? value : Number(String(value).replace(/\s/g, "").replace(",", "."));
      if (Number.isNaN(n)) return String(value);
      if (type === "percentage") return `${(n * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;
      const s = n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
      return type === "currency" ? `${s} ₫` : s;
    }
    case "date": {
      if (typeof value === "string" && parseIsoDate(value)) {
        const [y, m, d] = value.split("-");
        return `${d}/${m}/${y}`;
      }
      return String(value);
    }
    default:
      return String(value);
  }
}

export const PT_TO_PX = 96 / 72;
export const PX_TO_PT = 72 / 96;

/** Chiều rộng cột (ký tự Excel) sang px cho preview. */
export function colWidthPx(width: number): number {
  return Math.round(width * 7 + 5);
}

export function fontStack(font: string): string {
  return `"${font}", Calibri, "Segoe UI", Arial, sans-serif`;
}

export function normalizeHex(color: string | undefined, fallback = "#000000"): string {
  if (!color) return fallback;
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  return m ? `#${m[1].toUpperCase()}` : fallback;
}
