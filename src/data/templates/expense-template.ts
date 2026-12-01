import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const expenseTemplate: SpreadsheetTemplate = {
  id: "expense",
  name: "Theo dõi chi tiêu",
  description: "Ghi lại từng khoản chi theo ngày, danh mục và phương thức thanh toán.",
  category: "Tài chính",
  fileName: "theo-doi-chi-tieu",
  sheetName: "Chi tiêu",
  columns: [
    col("ngay", "Ngày", "date", 14),
    col("danhmuc", "Danh mục", "text", 20),
    col("noidung", "Nội dung", "text", 34, { wrapText: true }),
    col("sotien", "Số tiền", "currency", 18),
    col("phuongthuc", "Phương thức thanh toán", "text", 24),
  ],
  rows: [
    row({ ngay: "2026-11-03", danhmuc: "Ăn uống", noidung: "Cơm trưa với đối tác", sotien: 385000, phuongthuc: "Thẻ tín dụng" }),
    row({ ngay: "2026-11-05", danhmuc: "Di chuyển", noidung: "Vé tàu Hà Nội - Vinh", sotien: 612000, phuongthuc: "Chuyển khoản" }),
    row({ ngay: "2026-11-09", danhmuc: "Văn phòng", noidung: "Giấy in A4, mực máy in", sotien: 1247000, phuongthuc: "Tiền mặt" }),
    row(),
    row(),
  ],
  theme: baseTheme("green"),
};
