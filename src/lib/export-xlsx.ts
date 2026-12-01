import type { Border, Borders, Cell } from "exceljs";
import type { SpreadsheetDoc } from "@/types/spreadsheet";
import { downloadBlob } from "./download";
import {
  excelNumFmt,
  isRowMerged,
  mergedText,
  normalizeHex,
  parseIsoDate,
  PX_TO_PT,
  resolveBodyCell,
  resolveHeaderCell,
  visibleColumns,
  type ResolvedBorder,
  type ResolvedCell,
} from "./spreadsheet-styles";

function argb(hex: string): string {
  return `FF${normalizeHex(hex).slice(1)}`;
}

function toBorder(b: ResolvedBorder): Partial<Border> | undefined {
  if (!b.style) return undefined;
  return { style: b.style, color: { argb: argb(b.color) } };
}

function applyStyle(cell: Cell, r: ResolvedCell, numFmt?: string) {
  cell.font = {
    name: r.font,
    size: r.size,
    bold: r.bold,
    italic: r.italic,
    color: { argb: argb(r.color) },
  };
  if (r.bg) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(r.bg) } };
  cell.alignment = { horizontal: r.align, vertical: "middle", wrapText: r.wrap, indent: r.align === "left" ? 1 : 0 };
  const borders: Partial<Borders> = {};
  const t = toBorder(r.top);
  const b = toBorder(r.bottom);
  const l = toBorder(r.left);
  const rt = toBorder(r.right);
  if (t) borders.top = t;
  if (b) borders.bottom = b;
  if (l) borders.left = l;
  if (rt) borders.right = rt;
  cell.border = borders;
  if (numFmt) cell.numFmt = numFmt;
}

function toCellValue(value: unknown, dataType: string): string | number | boolean | Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "boolean") return value;
  if (dataType === "date" && typeof value === "string") {
    return parseIsoDate(value) ?? value;
  }
  if (dataType === "number" || dataType === "currency" || dataType === "percentage") {
    if (typeof value === "number") return value;
    const n = Number(String(value).replace(/\s/g, "").replace(",", "."));
    return Number.isNaN(n) ? String(value) : n;
  }
  return typeof value === "number" ? value : String(value);
}

/** Tạo workbook trực tiếp từ state của tài liệu rồi tải xuống. */
export async function exportXlsx(doc: SpreadsheetDoc): Promise<void> {
  const { default: ExcelJS } = await import("exceljs");
  const vis = visibleColumns(doc);
  if (vis.length === 0) throw new Error("Bảng chưa có cột nào đang hiện để xuất.");

  const wb = new ExcelJS.Workbook();
  wb.creator = "SheetCraft";
  wb.created = new Date();
  const ws = wb.addWorksheet(doc.sheetName.trim(), {
    views: doc.theme.freezeHeader ? [{ state: "frozen", xSplit: 0, ySplit: 1 }] : [{}],
  });

  doc.columns.forEach((c, i) => {
    const wsCol = ws.getColumn(i + 1);
    wsCol.width = c.width;
    wsCol.hidden = !!c.hidden;
  });

  // Hàng tiêu đề
  const headerRow = ws.getRow(1);
  doc.columns.forEach((c, i) => {
    headerRow.getCell(i + 1).value = c.header;
  });
  const hasRows = doc.rows.length > 0;
  headerRow.height = Math.round(doc.theme.defaultRowHeight * 1.15 * PX_TO_PT * 100) / 100;
  vis.forEach((c, vi) => {
    const idx = doc.columns.indexOf(c) + 1;
    applyStyle(headerRow.getCell(idx), resolveHeaderCell(doc, c, vi, vis.length, hasRows));
  });

  // Các hàng dữ liệu
  doc.rows.forEach((row, ri) => {
    const wr = ws.getRow(ri + 2);
    const first = vis[0];
    const merged = isRowMerged(row) && vis.length > 1;
    const sample = resolveBodyCell(doc, row, first, ri, 0, vis.length);
    wr.height = Math.round(sample.height * PX_TO_PT * 100) / 100;

    if (merged) {
      const firstIdx = doc.columns.indexOf(vis[0]) + 1;
      const lastIdx = doc.columns.indexOf(vis[vis.length - 1]) + 1;
      const master = wr.getCell(firstIdx);
      const text = mergedText(row, vis);
      master.value = text === null ? null : typeof text === "number" ? text : String(text);
      // Áp style cho mọi ô trong vùng gộp để viền hiển thị đúng.
      for (let ci = firstIdx; ci <= lastIdx; ci += 1) {
        const colDef = doc.columns[ci - 1];
        const vi = Math.max(0, vis.indexOf(colDef));
        const resolved = resolveBodyCell(doc, row, colDef.hidden ? first : colDef, ri, vi, vis.length, { merged: ci === lastIdx });
        applyStyle(wr.getCell(ci), { ...resolved, align: sample.align, wrap: false });
      }
      ws.mergeCells(ri + 2, firstIdx, ri + 2, lastIdx);
      return;
    }

    vis.forEach((c, vi) => {
      const idx = doc.columns.indexOf(c) + 1;
      const cell = wr.getCell(idx);
      cell.value = toCellValue(row.cells[c.id], c.dataType);
      applyStyle(cell, resolveBodyCell(doc, row, c, ri, vi, vis.length), excelNumFmt(c.dataType));
    });
  });

  if (doc.theme.autoFilter) {
    const from = doc.columns.indexOf(vis[0]) + 1;
    const to = doc.columns.indexOf(vis[vis.length - 1]) + 1;
    ws.autoFilter = { from: { row: 1, column: from }, to: { row: 1, column: to } };
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  downloadBlob(blob, `${doc.fileName.trim()}.xlsx`);
}
