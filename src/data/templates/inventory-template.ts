import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const inventoryTemplate: SpreadsheetTemplate = {
  id: "inventory",
  name: "Quản lý kho",
  description: "Theo dõi tồn kho theo mã sản phẩm, số lượng, đơn giá và vị trí lưu trữ.",
  category: "Vận hành",
  fileName: "quan-ly-kho",
  sheetName: "Kho hàng",
  columns: [
    col("ma", "Mã sản phẩm", "text", 16),
    col("ten", "Tên sản phẩm", "text", 30),
    col("soluong", "Số lượng", "number", 12),
    col("dongia", "Đơn giá", "currency", 16),
    col("vitri", "Vị trí", "text", 14),
    col("trangthai", "Trạng thái", "text", 16),
  ],
  rows: [
    row({ ma: "SP-0412", ten: "Ổ cứng SSD 512GB", soluong: 38, dongia: 1290000, vitri: "Kệ A2", trangthai: "Còn hàng" }),
    row({ ma: "SP-0587", ten: "Bàn phím cơ không dây", soluong: 6, dongia: 1850000, vitri: "Kệ B1", trangthai: "Sắp hết" }),
    row({ ma: "SP-0633", ten: "Chuột công thái học", soluong: 0, dongia: 790000, vitri: "Kệ B4", trangthai: "Hết hàng" }),
    row(),
    row(),
  ],
  theme: baseTheme("orange"),
};
