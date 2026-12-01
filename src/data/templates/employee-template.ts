import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const employeeTemplate: SpreadsheetTemplate = {
  id: "employee",
  name: "Quản lý nhân viên",
  description: "Danh sách nhân sự với mã, phòng ban, chức vụ, email liên hệ và tình trạng làm việc.",
  category: "Nhân sự",
  fileName: "quan-ly-nhan-vien",
  sheetName: "Nhân viên",
  columns: [
    col("ma", "Mã nhân viên", "text", 16),
    col("ten", "Họ tên", "text", 26),
    col("phongban", "Phòng ban", "text", 20),
    col("chucvu", "Chức vụ", "text", 22),
    col("email", "Email", "text", 30),
    col("trangthai", "Trạng thái", "text", 16),
  ],
  rows: [
    row({ ma: "NV0127", ten: "Lê Hoàng Phúc", phongban: "Kỹ thuật", chucvu: "Trưởng nhóm", email: "phuc.le@congty.vn", trangthai: "Đang làm" }),
    row({ ma: "NV0138", ten: "Đặng Thu Hà", phongban: "Kế toán", chucvu: "Kế toán tổng hợp", email: "ha.dang@congty.vn", trangthai: "Đang làm" }),
    row({ ma: "NV0152", ten: "Vũ Minh Quân", phongban: "Kinh doanh", chucvu: "Chuyên viên", email: "quan.vu@congty.vn", trangthai: "Thử việc" }),
    row(),
    row(),
  ],
  theme: baseTheme("blue"),
};
