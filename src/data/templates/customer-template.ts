import type { SpreadsheetTemplate } from "@/types/spreadsheet";
import { baseTheme } from "../themes";
import { col, row } from "./helpers";

export const customerTemplate: SpreadsheetTemplate = {
  id: "customer",
  name: "Danh sách khách hàng",
  description: "Lưu thông tin liên hệ khách hàng: mã, tên, số điện thoại, email và địa chỉ.",
  category: "Kinh doanh",
  fileName: "danh-sach-khach-hang",
  sheetName: "Khách hàng",
  columns: [
    col("ma", "Mã khách hàng", "text", 16),
    col("ten", "Tên", "text", 26),
    col("sdt", "Số điện thoại", "text", 18),
    col("email", "Email", "text", 28),
    col("diachi", "Địa chỉ", "text", 40, { wrapText: true }),
  ],
  rows: [
    row({ ma: "KH-2031", ten: "Công ty TNHH Bình Minh", sdt: "0912 847 193", email: "lienhe@binhminh.vn", diachi: "27 Lê Lợi, Quận 1, TP. Hồ Chí Minh" }),
    row({ ma: "KH-2044", ten: "Trần Quốc Việt", sdt: "0983 120 476", email: "viet.tran@mail.vn", diachi: "112 Nguyễn Văn Linh, Hải Châu, Đà Nẵng" }),
    row(),
    row(),
    row(),
  ],
  theme: baseTheme("gray"),
};
