import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const projectTemplate: SpreadsheetTemplate = {
  id: "project",
  name: "Theo dõi dự án",
  description: "Phân công công việc, mức ưu tiên, hạn hoàn thành và tiến độ của cả nhóm.",
  category: "Quản lý dự án",
  fileName: "theo-doi-du-an",
  sheetName: "Dự án",
  columns: [
    col("congviec", "Công việc", "text", 34, { wrapText: true }),
    col("phutrach", "Người phụ trách", "text", 22),
    col("uutien", "Mức độ ưu tiên", "text", 18),
    col("hanchot", "Ngày hết hạn", "date", 16),
    col("trangthai", "Trạng thái", "text", 18),
  ],
  rows: [
    row({ congviec: "Thiết kế màn hình đăng ký", phutrach: "Phạm Khánh Linh", uutien: "Cao", hanchot: "2026-12-05", trangthai: "Đang làm" }),
    row({ congviec: "Viết tài liệu API", phutrach: "Ngô Bảo Long", uutien: "Trung bình", hanchot: "2026-12-12", trangthai: "Chưa bắt đầu" }),
    row({ congviec: "Kiểm thử trên điện thoại", phutrach: "Trịnh Mai Anh", uutien: "Thấp", hanchot: "2026-12-19", trangthai: "Chưa bắt đầu" }),
    row(),
    row(),
  ],
  theme: baseTheme("violet"),
};
