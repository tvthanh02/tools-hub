import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const customTemplate: SpreadsheetTemplate = {
  id: "custom",
  name: "Bảng tính tùy chỉnh",
  description: "Khung bảng gọn gàng để bạn tự thêm cột, hàng và định dạng theo ý muốn.",
  category: "Đa năng",
  featured: true,
  fileName: "bang-tinh-tuy-chinh",
  sheetName: "Bảng tính",
  columns: [
    col("stt", "STT", "number", 8, { alignment: "center" }),
    col("ten", "Tên", "text", 26),
    col("mota", "Mô tả", "text", 38, { wrapText: true }),
    col("ngay", "Ngày tạo", "date", 16),
    col("trangthai", "Trạng thái", "text", 18),
  ],
  rows: [1, 2, 3, 4, 5].map((n) => row({ stt: n })),
  theme: baseTheme("blue"),
};
