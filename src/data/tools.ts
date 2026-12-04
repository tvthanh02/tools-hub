import { Download, FileSpreadsheet, type LucideIcon } from "lucide-react";

export type ToolCategory = "Bảng tính" | "Tạo mã" | "Văn bản" | "Tài liệu" | "Tính toán" | "Tải xuống";

/** Màu nhận diện riêng của từng công cụ (định nghĩa ở styles/index.css, tự đổi theo sáng/tối). */
export type ToolTone = "emerald" | "rose" | "sky" | "violet";

/** Nơi dữ liệu được xử lý. Hiển thị minh bạch trên từng công cụ. */
export type ToolRuntime = "browser" | "server";

/** Hình minh họa trên card trang chủ. */
export type ToolArtId = "excel" | "download";

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  /** Đường dẫn của công cụ. */
  to: string;
  tone: ToolTone;
  runsOn: ToolRuntime;
  art: ToolArtId;
  /** Từ khóa phụ để ô tìm kiếm hiểu được ý định ("tải", "bảng tính", ...). */
  keywords: string[];
  highlights?: string[];
}

export const RUNTIME_LABEL: Record<ToolRuntime, string> = {
  browser: "Chạy trên trình duyệt",
  server: "Qua máy chủ",
};

/** Chỉ liệt kê công cụ đã hoàn thiện. Thêm công cụ mới chỉ cần thêm một mục vào đây. */
export const TOOLS: Tool[] = [
  {
    id: "excel-template",
    name: "Trình tạo mẫu Excel",
    description: "Chọn mẫu dựng sẵn, chỉnh màu sắc, hàng và cột, xem trước ngay rồi tải file về dùng.",
    category: "Bảng tính",
    icon: FileSpreadsheet,
    to: "/tools/excel-template",
    tone: "emerald",
    runsOn: "browser",
    art: "excel",
    keywords: ["excel", "xlsx", "csv", "bảng tính", "mẫu", "template", "biểu mẫu", "bảng", "sheet"],
    highlights: ["7 mẫu dựng sẵn", "Xuất .xlsx giữ nguyên định dạng", "Xuất .csv đúng tiếng Việt"],
  },
  {
    id: "tiktok-downloader",
    name: "Tải video TikTok không logo",
    description: "Dán link video TikTok, xem trước rồi tải file MP4 không có logo về máy.",
    category: "Tải xuống",
    icon: Download,
    to: "/tools/tiktok-downloader",
    tone: "rose",
    runsOn: "server",
    art: "download",
    keywords: ["tiktok", "tải", "download", "video", "mp4", "không logo", "watermark", "tải video"],
  },
];

export function getTool(id: string) {
  return TOOLS.find((t) => t.id === id);
}
