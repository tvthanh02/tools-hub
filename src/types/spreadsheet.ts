export type RowType = "normal" | "title" | "section" | "summary" | "highlight" | "note";
export type CellAlignment = "left" | "center" | "right";
export type ColumnDataType = "text" | "number" | "currency" | "percentage" | "date";
export type BorderStyle = "thin" | "medium" | "thick" | "none";
export type CellValue = string | number | boolean | null;

export interface ColumnStyle {
  backgroundColor?: string;
  textColor?: string;
  bold?: boolean;
  alignment?: CellAlignment;
  wrapText?: boolean;
}

export interface ColumnDefinition {
  id: string;
  header: string;
  dataType: ColumnDataType;
  /** Chiều rộng theo đơn vị ký tự của Excel. */
  width: number;
  hidden?: boolean;
  style?: ColumnStyle;
}

export interface RowStyle {
  backgroundColor?: string;
  textColor?: string;
  /** Cỡ chữ (pt). */
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  alignment?: CellAlignment;
  /** Chiều cao hàng (px). */
  height?: number;
  mergeAcross?: boolean;
  borderStyle?: BorderStyle;
}

export interface SpreadsheetRow {
  id: string;
  type: RowType;
  cells: Record<string, CellValue>;
  style?: RowStyle;
}

export interface SpreadsheetTheme {
  headerBackground: string;
  headerTextColor: string;
  boldHeader: boolean;
  alternateRows: boolean;
  oddRowColor: string;
  evenRowColor: string;
  borders: boolean;
  outerBorder: boolean;
  fontFamily: string;
  /** Cỡ chữ (pt). */
  fontSize: number;
  /** Chiều cao hàng mặc định (px). */
  defaultRowHeight: number;
  freezeHeader: boolean;
  autoFilter: boolean;
}

/** Trạng thái đang chỉnh sửa. Preview và export cùng đọc từ đây. */
export interface SpreadsheetDoc {
  fileName: string;
  sheetName: string;
  columns: ColumnDefinition[];
  rows: SpreadsheetRow[];
  theme: SpreadsheetTheme;
}

export interface SpreadsheetTemplate extends SpreadsheetDoc {
  id: string;
  name: string;
  description: string;
  category: string;
  featured?: boolean;
}

export type Selection = { kind: "row"; id: string } | { kind: "col"; id: string } | null;
