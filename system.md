import pypandoc

content = r"""# PRODUCT SPECIFICATION — Công cụ tạo mẫu Excel

> Tên tạm thời: **SheetCraft**  
> Ngôn ngữ sản phẩm: **Tiếng Việt**  
> Nền tảng: React + TypeScript  
> Phạm vi: Landing page liệt kê công cụ và một công cụ tạo mẫu Excel chạy hoàn toàn trên trình duyệt.

## 1. Mục tiêu sản phẩm

Xây dựng website ReactJS có trang chủ tại `/` hiển thị danh sách các công cụ. Mỗi công cụ có route riêng.

Công cụ trọng tâm là **Trình tạo mẫu Excel**. Người dùng không phải tự tạo từng hàng, cột, header và định dạng trong Excel. Họ chỉ cần:

1. Chọn một mẫu có sẵn.
2. Tùy chỉnh màu sắc, kiểu hàng, cột và một số thuộc tính bảng.
3. Xem trước kết quả.
4. Xuất `.xlsx` hoặc `.csv`.
5. Mở file bằng Excel để tiếp tục nhập liệu và chỉnh sửa.

**Đây không phải ứng dụng thay thế Excel.** Không xây dựng spreadsheet editor đầy đủ, không cần nhập dữ liệu vào từng cell trên trình duyệt.

### Nguyên tắc

- Tối ưu tốc độ tạo template và giảm thao tác cho người dùng.
- Giao diện, nội dung, nhãn, hướng dẫn và thông báo đều bằng **tiếng Việt**.
- Tối giản, trực quan, hiện đại.
- Frontend-only trong MVP; không backend, đăng nhập hay database.
- Một template chủ đạo với customization engine dùng chung; sáu template phụ chỉ là preset cấu trúc.

## 2. Routes

### `/` — Trang chủ

- Landing page giới thiệu website và danh sách tools dạng card.
- Card có tên, mô tả ngắn, icon/hình minh họa và nút truy cập.
- **Trình tạo mẫu Excel** là công cụ nổi bật.
- Các tool chưa triển khai có thể ghi “Sắp ra mắt”.
- Responsive, hiện đại, gọn gàng.

### `/tools/excel-template` — Trình tạo mẫu Excel

Trang này gồm thư viện mẫu và màn hình tùy chỉnh. Có thể dùng hai bước trong cùng route hoặc state nội bộ, không cần tạo thêm route nếu không cần thiết.

## 3. User flow

```text
Trang chủ
  -> Trình tạo mẫu Excel
  -> Chọn mẫu
       -> Bảng tính tùy chỉnh (mẫu chủ đạo)
       -> Một trong sáu mẫu phụ
  -> Tùy chỉnh kiểu bảng / hàng / cột
  -> Xem trước trực tiếp
  -> Xuất XLSX hoặc CSV
  -> Mở file trong Excel và tiếp tục làm việc
```

Người dùng luôn bắt đầu từ một cấu trúc có sẵn, không phải dựng bảng từ đầu.

## 4. Thư viện mẫu

### 4.1. Mẫu chủ đạo: Bảng tính tùy chỉnh

Đây là phần quan trọng nhất, cần được đầu tư UX tốt nhất.

Trạng thái mặc định:
- Một hàng header có màu hiện đại.
- Một số cột mẫu: `STT`, `Tên`, `Mô tả`, `Ngày tạo`, `Trạng thái`.
- Một vài hàng trống để thể hiện cấu trúc.
- Viền nhẹ, font dễ đọc, chiều rộng cột hợp lý.
- Không cần dữ liệu nghiệp vụ mẫu phức tạp.

Người dùng có thể thêm/xóa/đổi tên/đổi thứ tự cột, thêm/xóa hàng và định dạng toàn bảng, từng hàng, từng cột.

### 4.2. Sáu mẫu phụ

Tất cả sử dụng chung customization engine. Không viết editor riêng cho từng mẫu.

| Mẫu | Các cột gợi ý |
|---|---|
| Quản lý nhân viên | Mã nhân viên, Họ tên, Phòng ban, Chức vụ, Email, Trạng thái |
| Theo dõi chi tiêu | Ngày, Danh mục, Nội dung, Số tiền, Phương thức thanh toán |
| Quản lý kho | Mã sản phẩm, Tên sản phẩm, Số lượng, Đơn giá, Vị trí, Trạng thái |
| Theo dõi dự án | Công việc, Người phụ trách, Mức độ ưu tiên, Ngày hết hạn, Trạng thái |
| Danh sách khách hàng | Mã khách hàng, Tên, Số điện thoại, Email, Địa chỉ |
| Quản lý điểm học sinh | Mã học sinh, Họ tên, Lớp, Điểm, Chuyên cần |

Mỗi card có tên, mô tả tiếng Việt, nhóm sử dụng, thumbnail/preview và nút **Sử dụng mẫu**.

## 5. Màn hình tùy chỉnh

### Bố cục

Desktop:
- Thanh trên: Quay lại, tên mẫu/tên file, nút xuất file.
- Sidebar: các thiết lập, phân thành tab hoặc nhóm `Kiểu bảng`, `Hàng`, `Cột`.
- Khu vực chính: preview bảng tính.
- Khi chọn hàng hoặc cột, sidebar hiển thị đúng thiết lập tương ứng.

Mobile:
- Sidebar chuyển thành drawer hoặc panel có thể mở/đóng.
- Preview vẫn dễ xem; có thể cho phép cuộn ngang.

### Preview

- Dùng HTML table/React component, không cần spreadsheet library.
- Mọi thay đổi cập nhật ngay lập tức.
- Click hàng để chọn hàng; click header để chọn cột.
- Hàng/cột đang chọn phải có trạng thái rõ ràng.
- Preview chỉ thể hiện cấu trúc và định dạng được hỗ trợ.
- Không cần nhập/sửa dữ liệu từng cell như Excel.
- Có thể dùng dữ liệu mẫu minh họa.

## 6. Tùy chỉnh

### 6.1. Kiểu bảng — áp dụng toàn bảng

| Tùy chọn | Điều khiển | Tác dụng |
|---|---|---|
| Màu nền tiêu đề | Color picker | Đổi nền header |
| Màu chữ tiêu đề | Color picker | Đổi màu chữ header |
| In đậm tiêu đề | Toggle | Bật/tắt chữ đậm |
| Màu xen kẽ các hàng | Toggle | Tô màu luân phiên hàng dữ liệu |
| Màu hàng chẵn/lẻ | Color picker | Chọn hai màu khi bật xen kẽ |
| Đường viền ô | Toggle | Bật/tắt viền cell |
| Viền ngoài bảng | Toggle | Bật/tắt viền bao quanh |
| Font chữ | Select | Chọn font phổ biến, tương thích Excel |
| Cỡ chữ | Select/number | Điều chỉnh cỡ chữ |
| Chiều cao hàng mặc định | Select/number | Điều chỉnh chiều cao |
| Cố định hàng tiêu đề | Toggle | Freeze top row trong XLSX |
| Bộ lọc dữ liệu | Toggle | Bật AutoFilter trong XLSX |

Bộ phối màu nhanh gợi ý:
- Xanh doanh nghiệp
- Xanh lá
- Tím hiện đại
- Xám tối giản
- Cam ấm
- Đen trắng

Khi chọn theme preset, cập nhật preview và theme state ngay lập tức. Người dùng vẫn có thể chỉnh từng màu sau đó.

`Cố định hàng tiêu đề` và `Bộ lọc dữ liệu` là thiết lập của XLSX. Preview chỉ cần phản ánh trạng thái đã bật. CSV không thể lưu các thuộc tính này.

### 6.2. Định dạng từng hàng

Khi click một hàng, hiển thị panel **Tùy chỉnh hàng**.

Các loại hàng:

| Loại | Mục đích |
|---|---|
| Hàng dữ liệu | Hàng bình thường |
| Tiêu đề lớn | Tiêu đề báo cáo/bảng, có thể gộp ô |
| Tiêu đề nhóm | Phân chia nhóm dữ liệu |
| Hàng tổng kết | Tổng số, tổng tiền, kết quả |
| Hàng nổi bật | Nhấn mạnh thông tin quan trọng |
| Hàng ghi chú | Hướng dẫn hoặc ghi chú |

Thuộc tính có thể chỉnh:
- Loại hàng.
- Màu nền và màu chữ.
- Cỡ chữ.
- In đậm / in nghiêng.
- Căn trái / giữa / phải.
- Chiều cao hàng.
- Kiểu viền.
- Gộp các ô trên hàng (Merge Across Columns).

Quy tắc:
- Chọn loại hàng áp dụng style mặc định tương ứng.
- Người dùng vẫn có thể tùy chỉnh style sau khi chọn loại.
- Chuyển về “Hàng dữ liệu” sẽ xóa style đặc biệt và dùng style thông thường.
- Hàng đặc biệt có màu nền riêng không bị màu xen kẽ ghi đè.
- Trước khi gộp ô, nếu các ô có nhiều nội dung, phải cảnh báo và yêu cầu xác nhận; không âm thầm làm mất dữ liệu.
- Chỉ cho phép merge với các hàng phù hợp; xử lý rõ ràng khi export XLSX.

### 6.3. Định dạng từng cột

Khi click header cột, hiển thị panel **Tùy chỉnh cột**.

Tùy chọn:
- Đổi tên cột.
- Kiểu dữ liệu: Văn bản, Số, Tiền tệ, Phần trăm, Ngày.
- Chiều rộng cột.
- Căn trái / giữa / phải.
- Màu nền và màu chữ riêng.
- In đậm.
- Tự động xuống dòng (Wrap Text).
- Ẩn/hiện cột.
- Xóa cột.

Thao tác cấu trúc:
- Thêm cột bên trái/phải.
- Xóa cột.
- Đổi thứ tự cột bằng kéo thả hoặc nút di chuyển.
- Đổi tên header.

Không cần công thức Excel hoặc nhập liệu đầy đủ trong MVP.

### 6.4. Tiện ích

Ưu tiên:
- Hoàn tác / Làm lại.
- Nhân bản hàng.
- Thêm hàng phía trên / phía dưới.
- Thêm cột bên trái / bên phải.
- Khôi phục thiết kế mặc định.
- Đổi tên file xuất.
- Đổi tên worksheet.

Nếu cần giảm scope, có thể triển khai Undo/Redo và Reset sau các chức năng cốt lõi.

## 7. Xuất file

### 7.1. XLSX — định dạng ưu tiên

Dùng **ExcelJS** tạo workbook/worksheet trực tiếp từ application state. Không chuyển HTML table thành Excel.

Cần bảo toàn các thuộc tính được hỗ trợ:
- Màu nền, màu chữ.
- Font, cỡ chữ, in đậm, in nghiêng.
- Căn lề.
- Chiều rộng cột, chiều cao hàng.
- Border.
- Màu xen kẽ hàng.
- Merge cells.
- Ẩn cột.
- Freeze header.
- AutoFilter.
- Tên worksheet.

Tạo file ở phía client và kích hoạt download. Tên file mặc định lấy từ tên mẫu; người dùng có thể đổi trước khi xuất.

### 7.2. CSV

CSV chỉ chứa dữ liệu dạng bảng, không lưu:
- Màu sắc, font, border, kích thước.
- Merge cells.
- Nhiều worksheet.
- Freeze panes, AutoFilter.
- Các thuộc tính trình bày khác.

Nếu có nhiều worksheet, yêu cầu người dùng chọn sheet muốn xuất hoặc thông báo CSV chỉ xuất một sheet.

Xử lý UTF-8 để tiếng Việt không bị lỗi khi mở bằng Excel. Có thể thêm UTF-8 BOM để tăng khả năng Excel nhận diện encoding.

### 7.3. Giao diện xuất

Nút **Xuất file** mở lựa chọn:
- **Excel Workbook (.xlsx)** — khuyến nghị, giữ định dạng.
- **CSV (.csv)** — chỉ dữ liệu.

Hiển thị giải thích ngắn về khác biệt hai định dạng trước khi tải.

## 8. Kiến trúc dữ liệu

Template, customization state, preview và export phải dùng chung một nguồn dữ liệu. Không xây dựng style riêng trong UI rồi viết logic export độc lập không đồng bộ.

Schema TypeScript khởi đầu:

```ts
type RowType =
  | "normal"
  | "title"
  | "section"
  | "summary"
  | "highlight"
  | "note";

type CellAlignment = "left" | "center" | "right";

type ColumnDataType =
  | "text"
  | "number"
  | "currency"
  | "percentage"
  | "date";

interface ColumnDefinition {
  id: string;
  header: string;
  dataType: ColumnDataType;
  width: number;
  hidden?: boolean;
  style?: {
    backgroundColor?: string;
    textColor?: string;
    bold?: boolean;
    alignment?: CellAlignment;
    wrapText?: boolean;
  };
}

interface SpreadsheetRow {
  id: string;
  type: RowType;
  cells: Record<string, string | number | boolean | null>;
  style?: {
    backgroundColor?: string;
    textColor?: string;
    fontSize?: number;
    bold?: boolean;
    italic?: boolean;
    alignment?: CellAlignment;
    height?: number;
    mergeAcross?: boolean;
    borderStyle?: "thin" | "medium" | "thick" | "none";
  };
}

interface SpreadsheetTheme {
  headerBackground: string;
  headerTextColor: string;
  boldHeader: boolean;
  alternateRows: boolean;
  oddRowColor: string;
  evenRowColor: string;
  borders: boolean;
  outerBorder: boolean;
  fontFamily: string;
  fontSize: number;
  defaultRowHeight: number;
  freezeHeader: boolean;
  autoFilter: boolean;
}

interface SpreadsheetTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  columns: ColumnDefinition[];
  rows: SpreadsheetRow[];
  theme: SpreadsheetTheme;
}
```

Có thể điều chỉnh schema khi implement, nhưng phải đảm bảo:
- Mỗi hàng và cột có ID ổn định.
- Cell liên kết với cột qua `column.id`.
- Global theme, row style và column style tách biệt.
- Preview và export đọc cùng state.
- Không hardcode logic theo tên template.
- Thêm template mới chỉ cần khai báo preset data/schema.

Thứ tự ưu tiên style khi render cell:
1. Style riêng của cell (nếu bổ sung trong tương lai).
2. Style riêng của row.
3. Style riêng của column.
4. Global theme và mặc định.

Với MVP chưa cần cell-level customization.

## 9. Công nghệ

| Hạng mục | Công nghệ |
|---|---|
| Framework | React + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS |
| UI | shadcn/ui |
| Routing | React Router |
| State | React state hoặc Zustand |
| Preview | HTML Table / React components |
| XLSX | ExcelJS |
| CSV | PapaParse hoặc hàm serialize riêng |
| Icons | Lucide |

Không dùng Univer hoặc Handsontable trong MVP. Không cần backend, authentication hay database. Có thể dùng localStorage để khôi phục trạng thái gần nhất nếu đơn giản và hữu ích, nhưng không phải yêu cầu bắt buộc.

## 10. Cấu trúc thư mục tham khảo

```text
src/
  app/
    App.tsx
    router.tsx
  pages/
    HomePage.tsx
    ExcelTemplatePage.tsx
  components/
    layout/
      AppHeader.tsx
      ToolCard.tsx
    template-gallery/
      TemplateGallery.tsx
      TemplateCard.tsx
    spreadsheet/
      SpreadsheetPreview.tsx
      SpreadsheetToolbar.tsx
    customization/
      GlobalStylePanel.tsx
      RowStylePanel.tsx
      ColumnStylePanel.tsx
      ThemePicker.tsx
      ColorPickerField.tsx
    export/
      ExportDialog.tsx
  data/
    templates/
      custom-template.ts
      employee-template.ts
      expense-template.ts
      inventory-template.ts
      project-template.ts
      customer-template.ts
      student-template.ts
    themes.ts
  hooks/
    useSpreadsheet.ts
    useUndoRedo.ts
  lib/
    export-xlsx.ts
    export-csv.ts
    spreadsheet-styles.ts
  types/
    spreadsheet.ts
  store/
    spreadsheet-store.ts
  styles/
    index.css
```

Đây là cấu trúc gợi ý; ưu tiên convention hiện có của repository. Không tạo abstraction quá mức.

## 11. UI/UX và ngôn ngữ

### Ngôn ngữ giao diện

Toàn bộ UI phải dùng tiếng Việt tự nhiên, nhất quán.

| Thuật ngữ | Nhãn tiếng Việt |
|---|---|
| Template Gallery | Thư viện mẫu |
| Custom Spreadsheet | Bảng tính tùy chỉnh |
| Preview | Xem trước |
| Customize | Tùy chỉnh |
| Global Styles | Kiểu bảng |
| Row Formatting | Định dạng hàng |
| Column Formatting | Định dạng cột |
| Header Color | Màu tiêu đề |
| Alternating Rows | Màu xen kẽ các hàng |
| Freeze Header | Cố định hàng tiêu đề |
| Auto Filter | Bộ lọc dữ liệu |
| Export | Xuất file |
| Reset to Default | Khôi phục mặc định |
| Undo / Redo | Hoàn tác / Làm lại |
| Add Row | Thêm hàng |
| Add Column | Thêm cột |
| Delete | Xóa |
| Duplicate | Nhân bản |

Có thể giữ nguyên `.xlsx`, `.csv`, ExcelJS và tên kỹ thuật cần thiết.

### Phong cách thiết kế

- Hiện đại, tối giản, sạch sẽ.
- Nền sáng, typography dễ đọc, khoảng trắng hợp lý.
- Màu sắc tinh tế, không lạm dụng màu nổi.
- Preview là khu vực trọng tâm.
- Panel cài đặt rõ ràng, dễ tìm.
- Toggle, color picker, select có trạng thái trực quan.
- Responsive desktop/tablet/mobile.
- Có hover, focus, selected, disabled, empty và error states.
- Có thông báo thành công/lỗi bằng tiếng Việt.

Tránh:
- Giao diện mô phỏng toàn bộ Excel.
- Quá nhiều modal hoặc bước không cần thiết.
- Tính năng không phục vụ mục tiêu tạo template nhanh.

## 12. Ngoài phạm vi MVP

Không triển khai:
- Nhập/sửa dữ liệu từng cell như Excel.
- Công thức hoặc calculation engine.
- Pivot Table, biểu đồ.
- Import file Excel có sẵn để chỉnh sửa.
- Cộng tác nhiều người.
- Đăng nhập, phân quyền.
- Backend, database, cloud storage.
- AI assistant.
- Marketplace template.
- Chia sẻ template qua URL.

## 13. Tiêu chí nghiệm thu

### Trang chủ
- [ ] `/` hiển thị landing page tiếng Việt.
- [ ] Có card Trình tạo mẫu Excel và điều hướng đúng route.
- [ ] Các tool chưa làm có thể hiển thị “Sắp ra mắt”.

### Thư viện mẫu
- [ ] Có mẫu chủ đạo Bảng tính tùy chỉnh.
- [ ] Có đủ sáu mẫu phụ đã liệt kê.
- [ ] Chọn bất kỳ mẫu nào cũng mở cùng customization engine.
- [ ] Tất cả tên và mô tả đều bằng tiếng Việt.

### Tùy chỉnh và preview
- [ ] Thay màu header và màu chữ header.
- [ ] Bật/tắt màu xen kẽ và thay màu hàng chẵn/lẻ.
- [ ] Bật/tắt border, outer border, bold header.
- [ ] Chọn theme preset.
- [ ] Chọn hàng và đổi loại hàng.
- [ ] Tùy chỉnh style hàng và merge cells an toàn.
- [ ] Chọn cột, đổi tên, đổi kiểu dữ liệu, chiều rộng, màu và alignment.
- [ ] Thêm/xóa/đổi thứ tự hàng và cột.
- [ ] Preview cập nhật tức thì và phản ánh đúng state.

### Export
- [ ] XLSX tải được và mở được trong Excel.
- [ ] XLSX giữ các style và thuộc tính được hỗ trợ.
- [ ] Freeze header và AutoFilter hoạt động trong XLSX khi bật.
- [ ] CSV tải được và chứa dữ liệu đúng.
- [ ] CSV có encoding phù hợp với tiếng Việt.
- [ ] Tên file và tên worksheet được áp dụng đúng.
- [ ] Có giải thích rõ CSV không giữ định dạng.

### Chất lượng
- [ ] Không có lỗi console nghiêm trọng.
- [ ] Không có nút hoặc toggle chỉ để trang trí; mọi control hiển thị đều hoạt động.
- [ ] Có xử lý trường hợp dữ liệu không hợp lệ khi export.
- [ ] Responsive ở kích thước màn hình phổ biến.
- [ ] Không phát sinh yêu cầu backend hoặc tài khoản người dùng.

## 14. Thứ tự triển khai đề xuất

1. Khảo sát repository hiện tại và giữ nguyên convention phù hợp.
2. Dựng layout, routing và landing page tiếng Việt.
3. Định nghĩa TypeScript schema và bảy template preset.
4. Dựng preview HTML table từ schema/state.
5. Implement Global Style panel và theme presets.
6. Implement chọn hàng, Row Formatting và merge.
7. Implement chọn cột, Column Formatting và thao tác cấu trúc.
8. Implement XLSX export bằng ExcelJS.
9. Implement CSV export và encoding tiếng Việt.
10. Kiểm thử các file tải xuống thực tế trong Excel hoặc ứng dụng tương thích.
11. Hoàn thiện responsive, trạng thái tương tác và thông báo.

**Ưu tiên hoàn thiện luồng cốt lõi end-to-end trước**: chọn mẫu → đổi màu/header → preview → xuất XLSX. Sau đó mới hoàn thiện các tùy chỉnh nâng cao.

---

## 15. Hướng dẫn cho AI Coding Agent

Hãy implement trực tiếp trong repository hiện tại.

Trước khi code:
- Kiểm tra cấu trúc project, package manager và các thư viện đã có.
- Không ghi đè cấu hình hoặc thay đổi stack hiện tại nếu không cần thiết.
- Nếu dự án đã có component hoặc design system phù hợp, hãy tái sử dụng.

Trong quá trình implement:
- TypeScript rõ ràng, component có trách nhiệm cụ thể.
- Dùng một nguồn state thống nhất cho preview và export.
- Tránh over-engineering.
- Không thêm backend.
- Không để control giả hoặc chức năng chỉ có giao diện.
- Toàn bộ nội dung người dùng nhìn thấy phải bằng tiếng Việt.

Khi hoàn tất:
- Chạy lint/typecheck/build nếu repository có scripts tương ứng.
- Sửa các lỗi phát sinh.
- Báo cáo những chức năng đã hoàn thành, cách chạy project và những giới hạn còn lại.
"""

output_path = "/mnt/data/product-spec-excel-template.md"
pypandoc.convert_text(
    content,
    "md",
    format="md",
    outputfile=output_path,
    extra_args=["--standalone"]
)
print(output_path)
