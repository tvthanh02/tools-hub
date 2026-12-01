import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/dialog";
import { Button, Field, SelectInput, TextInput } from "@/components/ui/controls";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { toast } from "@/store/toast-store";
import { exportXlsx } from "@/lib/export-xlsx";
import { exportCsv, type CsvDelimiter } from "@/lib/export-csv";
import { validateFileName, validateSheetName } from "@/lib/download";
import { visibleColumns } from "@/lib/spreadsheet-styles";
import { cn } from "@/lib/utils";
import { FormatCompare } from "./FormatCompare";

type Format = "xlsx" | "csv";

export function ExportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const doc = useSpreadsheet((s) => s.doc);
  const setFileName = useSpreadsheet((s) => s.setFileName);
  const setSheetName = useSpreadsheet((s) => s.setSheetName);
  const [format, setFormat] = useState<Format>("xlsx");
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(",");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);

  const fileError = validateFileName(doc.fileName);
  const sheetError = format === "xlsx" ? validateSheetName(doc.sheetName) : null;
  const noColumns = visibleColumns(doc).length === 0;

  const run = async () => {
    setTouched(true);
    if (fileError || sheetError) return;
    if (noColumns) {
      toast.error("Bảng chưa có cột nào đang hiện để xuất. Hãy hiện ít nhất một cột.");
      return;
    }
    setBusy(true);
    try {
      if (format === "xlsx") await exportXlsx(doc);
      else exportCsv(doc, delimiter);
      toast.success(`Đã tải xuống ${doc.fileName.trim()}.${format}`);
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? `Không thể xuất file: ${e.message}` : "Không thể xuất file. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  const options: { id: Format; title: string; badge?: string; body: string; icon: typeof FileText }[] = [
    {
      id: "xlsx",
      title: "Excel Workbook (.xlsx)",
      badge: "Khuyến nghị",
      body: "Giữ màu sắc, font, viền, gộp ô, cố định hàng tiêu đề và bộ lọc.",
      icon: FileSpreadsheet,
    },
    {
      id: "csv",
      title: "CSV (.csv)",
      body: "Chỉ chứa dữ liệu dạng bảng. Không lưu màu sắc, viền, gộp ô hay các thiết lập định dạng.",
      icon: FileText,
    },
  ];

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Xuất file"
      description="Chọn định dạng và đặt tên trước khi tải về."
      width="max-w-2xl"
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Hủy</Button>
          <Button variant="primary" onClick={run} disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            {busy ? "Đang tạo file" : "Tải xuống"}
          </Button>
        </>
      }
    >
      <div className="grid gap-5">
        <div role="radiogroup" aria-label="Định dạng file" className="grid gap-2.5">
          {options.map((o) => {
            const on = format === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setFormat(o.id)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                  on ? "border-accent bg-accent-soft" : "border-line-strong hover:border-faint",
                )}
              >
                <o.icon className={cn("mt-0.5 size-5 shrink-0", on ? "text-accent" : "text-muted")} />
                <span className="grid gap-1">
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {o.title}
                    {o.badge && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-fg">{o.badge}</span>}
                  </span>
                  <span className="text-[13px] leading-relaxed text-muted">{o.body}</span>
                </span>
              </button>
            );
          })}
        </div>

        <FormatCompare />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tên file" htmlFor="exp-file" error={touched ? fileError : null} hint={`Tải về: ${doc.fileName.trim() || "..."}.${format}`}>
            <TextInput id="exp-file" value={doc.fileName} onChange={(e) => setFileName(e.target.value)} aria-invalid={touched && !!fileError} />
          </Field>
          {format === "xlsx" ? (
            <Field label="Tên worksheet" htmlFor="exp-sheet" error={touched ? sheetError : null} hint="Tối đa 31 ký tự.">
              <TextInput id="exp-sheet" value={doc.sheetName} onChange={(e) => setSheetName(e.target.value)} aria-invalid={touched && !!sheetError} />
            </Field>
          ) : (
            <Field label="Dấu phân cách" htmlFor="exp-delim" hint="Excel bản tiếng Việt thường dùng dấu chấm phẩy.">
              <SelectInput id="exp-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value as CsvDelimiter)}>
                <option value=",">Dấu phẩy (,)</option>
                <option value=";">Dấu chấm phẩy (;)</option>
              </SelectInput>
            </Field>
          )}
        </div>

        {format === "csv" && (
          <p className="rounded-lg bg-surface-2 px-3.5 py-3 text-[13px] leading-relaxed text-muted">
            CSV chỉ xuất một sheet ({doc.sheetName || "Bảng tính"}), mã hóa UTF-8 có BOM để Excel đọc đúng tiếng Việt. Các cột đang ẩn sẽ không được xuất.
          </p>
        )}
        {noColumns && (
          <p role="alert" className="text-[13px] font-medium text-danger">
            Tất cả cột đang bị ẩn. Hãy hiện ít nhất một cột trước khi xuất.
          </p>
        )}
      </div>
    </Modal>
  );
}
