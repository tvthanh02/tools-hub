import type { SpreadsheetDoc } from "@/types/spreadsheet";
import { downloadBlob } from "./download";
import { parseIsoDate, visibleColumns } from "./spreadsheet-styles";

export type CsvDelimiter = "," | ";";

function escapeField(raw: string, delimiter: CsvDelimiter): string {
  if (raw.includes(delimiter) || raw.includes('"') || raw.includes("\n") || raw.includes("\r")) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

function cellToText(value: unknown, dataType: string): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (dataType === "date" && typeof value === "string" && parseIsoDate(value)) {
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  }
  return String(value);
}

export function buildCsv(doc: SpreadsheetDoc, delimiter: CsvDelimiter = ","): string {
  const vis = visibleColumns(doc);
  const lines: string[] = [];
  lines.push(vis.map((c) => escapeField(c.header, delimiter)).join(delimiter));
  for (const row of doc.rows) {
    lines.push(
      vis.map((c) => escapeField(cellToText(row.cells[c.id], c.dataType), delimiter)).join(delimiter),
    );
  }
  return lines.join("\r\n");
}

/** CSV UTF-8 có BOM để Excel nhận đúng tiếng Việt. */
export function exportCsv(doc: SpreadsheetDoc, delimiter: CsvDelimiter = ","): void {
  if (visibleColumns(doc).length === 0) throw new Error("Bảng chưa có cột nào đang hiện để xuất.");
  const blob = new Blob(["﻿", buildCsv(doc, delimiter)], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, `${doc.fileName.trim()}.csv`);
}
