import type { SpreadsheetDoc, SpreadsheetTemplate } from "@/types/spreadsheet";
import { customTemplate } from "./custom-template";
import { customerTemplate } from "./customer-template";
import { employeeTemplate } from "./employee-template";
import { expenseTemplate } from "./expense-template";
import { inventoryTemplate } from "./inventory-template";
import { projectTemplate } from "./project-template";
import { studentTemplate } from "./student-template";

export const TEMPLATES: SpreadsheetTemplate[] = [
  customTemplate,
  employeeTemplate,
  expenseTemplate,
  inventoryTemplate,
  projectTemplate,
  customerTemplate,
  studentTemplate,
];

export const FEATURED_TEMPLATE = customTemplate;
export const SECONDARY_TEMPLATES = TEMPLATES.filter((t) => !t.featured);

export function getTemplate(id: string | null | undefined): SpreadsheetTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

/** Tách phần dữ liệu có thể chỉnh sửa khỏi metadata của mẫu (bản sao sâu). */
export function templateToDoc(t: SpreadsheetTemplate): SpreadsheetDoc {
  return structuredClone({
    fileName: t.fileName,
    sheetName: t.sheetName,
    columns: t.columns,
    rows: t.rows,
    theme: t.theme,
  });
}
