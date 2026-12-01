export interface ExcelHelp {
  title: string;
  /** Các bước làm tương ứng trong Excel thật. */
  steps: string[];
  /** Phím tắt (Windows). */
  shortcut?: string;
}

export const EXCEL_HELP = {
  boldHeader: {
    title: "In đậm trong Excel",
    steps: ["Chọn hàng tiêu đề.", "Nhấn nút B trên thẻ Trang đầu (Home)."],
    shortcut: "Ctrl + B",
  },
  alternateRows: {
    title: "Tô màu xen kẽ trong Excel",
    steps: [
      "Chọn vùng dữ liệu.",
      "Trang đầu (Home) > Định dạng dạng Bảng (Format as Table), chọn một kiểu có sọc.",
      "Hoặc dùng Định dạng có điều kiện với công thức =MOD(ROW();2)=0.",
    ],
    shortcut: "Ctrl + T",
  },
  borders: {
    title: "Kẻ viền ô trong Excel",
    steps: ["Chọn vùng cần kẻ viền.", "Trang đầu (Home) > biểu tượng Viền (Borders) > Mọi đường viền (All Borders)."],
    shortcut: "Ctrl + 1, thẻ Border",
  },
  outerBorder: {
    title: "Viền ngoài bảng trong Excel",
    steps: ["Chọn toàn bộ vùng bảng.", "Trang đầu (Home) > Viền (Borders) > Viền ngoài (Outside Borders)."],
    shortcut: "Ctrl + Shift + &",
  },
  freezeHeader: {
    title: "Cố định hàng tiêu đề trong Excel",
    steps: ["Chọn một ô bất kỳ.", "Thẻ Xem (View) > Cố định ngăn (Freeze Panes) > Cố định hàng trên cùng (Freeze Top Row)."],
    shortcut: "Alt, W, F, R",
  },
  autoFilter: {
    title: "Bật bộ lọc trong Excel",
    steps: ["Chọn một ô trong hàng tiêu đề.", "Thẻ Dữ liệu (Data) > Bộ lọc (Filter)."],
    shortcut: "Ctrl + Shift + L",
  },
  merge: {
    title: "Gộp ô trong Excel",
    steps: [
      "Chọn các ô trên cùng một hàng.",
      "Trang đầu (Home) > Hợp nhất và căn giữa (Merge & Center) > Hợp nhất qua các cột (Merge Across).",
      "Excel chỉ giữ giá trị ở ô đầu tiên và sẽ hỏi trước khi xóa phần còn lại.",
    ],
    shortcut: "Alt, H, M, A",
  },
  wrapText: {
    title: "Tự động xuống dòng trong Excel",
    steps: ["Chọn ô hoặc cả cột.", "Trang đầu (Home) > Bao chữ (Wrap Text)."],
    shortcut: "Alt, H, W",
  },
  hideColumn: {
    title: "Ẩn và hiện cột trong Excel",
    steps: [
      "Nhấp chuột phải vào tiêu đề cột (A, B, C...) > Ẩn (Hide).",
      "Để hiện lại: chọn hai cột nằm hai bên cột đã ẩn, nhấp chuột phải > Hiện (Unhide).",
    ],
    shortcut: "Ctrl + 0 (ẩn), Ctrl + Shift + 0 (hiện)",
  },
  bold: {
    title: "In đậm trong Excel",
    steps: ["Chọn ô, hàng hoặc cột.", "Nhấn nút B trên thẻ Trang đầu (Home)."],
    shortcut: "Ctrl + B",
  },
  italic: {
    title: "In nghiêng trong Excel",
    steps: ["Chọn ô, hàng hoặc cột.", "Nhấn nút I trên thẻ Trang đầu (Home)."],
    shortcut: "Ctrl + I",
  },
} satisfies Record<string, ExcelHelp>;
