import { Download, FileSpreadsheet, type LucideIcon } from "lucide-react";

export type ToolCategory = "Bảng tính" | "Tạo mã" | "Văn bản" | "Tài liệu" | "Tính toán" | "Tải xuống";

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  /** Đường dẫn của công cụ. */
  to: string;
  /** Có khóa này thì công cụ được giới thiệu nổi bật kèm bản xem trước thật. */
  showcaseTemplateId?: string;
  highlights?: string[];
}

/** Chỉ liệt kê công cụ đã hoàn thiện. Thêm công cụ mới chỉ cần thêm một mục vào đây. */
export const TOOLS: Tool[] = [
  {
    id: "excel-template",
    name: "Trình tạo mẫu Excel",
    description: "Chọn mẫu dựng sẵn, chỉnh màu sắc, hàng và cột, xem trước ngay rồi tải file về dùng.",
    category: "Bảng tính",
    icon: FileSpreadsheet,
    to: "/tools/excel-template",
    showcaseTemplateId: "employee",
    highlights: ["7 mẫu dựng sẵn", "Xuất .xlsx giữ nguyên định dạng", "Xuất .csv đúng tiếng Việt"],
  },
  {
    id: "tiktok-downloader",
    name: "Tải video TikTok không logo",
    description: "Dán link video TikTok, xem trước rồi tải file MP4 không có logo về máy.",
    category: "Tải xuống",
    icon: Download,
    to: "/tools/tiktok-downloader",
  },
];

/** Chỉ hiện bộ lọc và ô tìm kiếm khi danh sách đủ dài để cần đến chúng. */
export const SHOW_TOOL_FILTERS = TOOLS.length > 4;

export const TOOL_CATEGORIES: ToolCategory[] = Array.from(new Set(TOOLS.map((t) => t.category)));
