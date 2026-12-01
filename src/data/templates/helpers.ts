import type {
  CellValue,
  ColumnDataType,
  ColumnDefinition,
  ColumnStyle,
  SpreadsheetRow,
} from "@/types/spreadsheet";

let counter = 0;
export function uid(prefix: string): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export function col(
  id: string,
  header: string,
  dataType: ColumnDataType = "text",
  width = 18,
  style?: ColumnStyle,
): ColumnDefinition {
  return { id, header, dataType, width, ...(style ? { style } : {}) };
}

export function row(cells: Record<string, CellValue> = {}): SpreadsheetRow {
  return { id: uid("r"), type: "normal", cells };
}
