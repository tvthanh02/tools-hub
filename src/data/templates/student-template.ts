import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const studentTemplate: SpreadsheetTemplate = {
  id: "student",
  name: "Quản lý điểm học sinh",
  description: "Bảng điểm theo lớp với mã học sinh, điểm số và chuyên cần.",
  category: "Giáo dục",
  fileName: "quan-ly-diem-hoc-sinh",
  sheetName: "Bảng điểm",
  columns: [
    col("ma", "Mã học sinh", "text", 16),
    col("ten", "Họ tên", "text", 26),
    col("lop", "Lớp", "text", 10, { alignment: "center" }),
    col("diem", "Điểm", "number", 10, { alignment: "center" }),
    col("chuyencan", "Chuyên cần", "percentage", 14, { alignment: "center" }),
  ],
  rows: [
    row({ ma: "HS2401", ten: "Bùi Gia Hân", lop: "10A3", diem: 8.6, chuyencan: 0.97 }),
    row({ ma: "HS2402", ten: "Hồ Đức Thịnh", lop: "10A3", diem: 7.2, chuyencan: 0.91 }),
    row({ ma: "HS2417", ten: "Lương Tuệ Nhi", lop: "10A5", diem: 9.1, chuyencan: 1 }),
    row(),
    row(),
  ],
  theme: baseTheme("mono"),
};
