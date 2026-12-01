import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ArrowLeftToLine,
  ArrowRight,
  ArrowRightToLine,
  Bold,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  WrapText,
} from "lucide-react";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { toast } from "@/store/toast-store";
import type { ColumnDataType } from "@/types/spreadsheet";
import { Button, ColorField, Field, Group, NumberInput, Segmented, SelectInput, TextInput, ToggleButton, Switch } from "@/components/ui/controls";
import { cn } from "@/lib/utils";
import { AddCountButton } from "@/components/ui/AddCountButton";
import { EXCEL_HELP } from "@/data/excel-help";
import { EmptyHint } from "./RowStylePanel";

const DATA_TYPES: { value: ColumnDataType; label: string }[] = [
  { value: "text", label: "Văn bản" },
  { value: "number", label: "Số" },
  { value: "currency", label: "Tiền tệ" },
  { value: "percentage", label: "Phần trăm" },
  { value: "date", label: "Ngày" },
];

function ColumnList() {
  const doc = useSpreadsheet((s) => s.doc);
  const selection = useSpreadsheet((s) => s.selection);
  const select = useSpreadsheet((s) => s.select);
  const patchColumn = useSpreadsheet((s) => s.patchColumn);
  const addColumn = useSpreadsheet((s) => s.addColumn);

  return (
    <Group title={`Danh sách cột (${doc.columns.length})`}>
      <ul className="grid gap-1">
        {doc.columns.map((c) => {
          const on = selection?.kind === "col" && selection.id === c.id;
          return (
            <li key={c.id} className={cn("flex items-center gap-1 rounded-lg border pr-1 transition-colors", on ? "border-accent bg-accent-soft" : "border-transparent hover:bg-surface-2")}>
              <button
                type="button"
                onClick={() => select({ kind: "col", id: c.id })}
                aria-pressed={on}
                className={cn("min-w-0 flex-1 truncate px-3 py-2 text-left text-sm", c.hidden ? "text-faint line-through" : "text-ink", on && "font-medium")}
              >
                {c.header || "(Chưa đặt tên)"}
              </button>
              <button
                type="button"
                onClick={() => patchColumn(c.id, { hidden: !c.hidden })}
                aria-label={c.hidden ? `Hiện cột ${c.header}` : `Ẩn cột ${c.header}`}
                title={c.hidden ? "Hiện cột" : "Ẩn cột"}
                className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink"
              >
                {c.hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </li>
          );
        })}
      </ul>
      <AddCountButton kind="col" label="Thêm cột" icon={<Plus className="size-4" />} position="vào cuối bảng" onAdd={(n) => addColumn(null, "right", n)} />
    </Group>
  );
}

export function ColumnStylePanel() {
  const selection = useSpreadsheet((s) => s.selection);
  const doc = useSpreadsheet((s) => s.doc);
  const st = useSpreadsheet();

  const index = selection?.kind === "col" ? doc.columns.findIndex((c) => c.id === selection.id) : -1;
  const col = index >= 0 ? doc.columns[index] : undefined;

  if (!col) {
    return (
      <div>
        <EmptyHint icon="col" title="Chưa chọn cột nào" body="Nhấn vào tiêu đề cột trong bảng xem trước hoặc chọn từ danh sách bên dưới." />
        <div className="mt-5">
          <ColumnList />
        </div>
      </div>
    );
  }

  const style = col.style ?? {};
  const patch = (p: Parameters<typeof st.patchColumnStyle>[1], key?: string) => st.patchColumnStyle(col.id, p, key);
  const hiddenCount = doc.columns.filter((c) => c.hidden).length;

  return (
    <div>
      <ColumnList />

      <Group title="Cột đang chọn">
        <Field label="Tên cột" htmlFor="col-name" error={col.header.trim() ? null : "Tên cột đang trống."}>
          <TextInput id="col-name" value={col.header} onChange={(e) => st.patchColumn(col.id, { header: e.target.value }, "header")} placeholder="Nhập tên cột" />
        </Field>
        <Field label="Kiểu dữ liệu" htmlFor="col-type" hint="Quyết định cách hiển thị và định dạng số trong Excel.">
          <SelectInput id="col-type" value={col.dataType} onChange={(e) => st.patchColumn(col.id, { dataType: e.target.value as ColumnDataType })}>
            {DATA_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Chiều rộng" htmlFor="col-width">
          <div className="flex items-center gap-3">
            <input
              id="col-width"
              type="range"
              min={6}
              max={60}
              value={col.width}
              onChange={(e) => st.patchColumn(col.id, { width: Number(e.target.value) }, "width")}
              className="h-2 flex-1 cursor-pointer accent-[var(--accent)]"
            />
            <div className="w-24">
              <NumberInput value={col.width} min={6} max={60} onChange={(v) => st.patchColumn(col.id, { width: v }, "width")} suffix="ký tự" />
            </div>
          </div>
        </Field>
      </Group>

      <Group title="Màu sắc và chữ">
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Màu nền cột" value={style.backgroundColor} onChange={(v) => patch({ backgroundColor: v }, "bg")} onClear={() => patch({ backgroundColor: undefined })} />
          <ColorField label="Màu chữ cột" value={style.textColor} fallback="#18181B" onChange={(v) => patch({ textColor: v }, "fg")} onClear={() => patch({ textColor: undefined })} />
        </div>
        <p className="-mt-1 text-xs leading-relaxed text-muted">Màu riêng của hàng sẽ được ưu tiên hơn màu cột.</p>
        <Field label="Căn lề">
          <Segmented
            label="Căn lề cột"
            value={style.alignment}
            onChange={(v) => patch({ alignment: v })}
            options={[
              { value: "left", label: "Căn trái", icon: <AlignLeft className="size-4" /> },
              { value: "center", label: "Căn giữa", icon: <AlignCenter className="size-4" /> },
              { value: "right", label: "Căn phải", icon: <AlignRight className="size-4" /> },
            ]}
          />
        </Field>
        <div className="flex gap-2">
          <ToggleButton help={EXCEL_HELP.bold} label="In đậm" pressed={!!style.bold} onChange={(v) => patch({ bold: v || undefined })}>
            <Bold className="size-4" /> Đậm
          </ToggleButton>
          <ToggleButton help={EXCEL_HELP.wrapText} label="Tự động xuống dòng" pressed={!!style.wrapText} onChange={(v) => patch({ wrapText: v || undefined })}>
            <WrapText className="size-4" /> Xuống dòng
          </ToggleButton>
        </div>
      </Group>

      <Group title="Hiển thị">
        <Switch
          label="Ẩn cột này"
          help={EXCEL_HELP.hideColumn}
          description={hiddenCount ? `Đang ẩn ${hiddenCount} cột. Cột ẩn vẫn nằm trong .xlsx nhưng không có trong .csv.` : "Cột ẩn vẫn nằm trong .xlsx nhưng không có trong .csv."}
          checked={!!col.hidden}
          onChange={(v) => st.patchColumn(col.id, { hidden: v })}
        />
      </Group>

      <Group title="Thao tác">
        <div className="grid grid-cols-2 gap-2">
          <AddCountButton kind="col" label="Thêm bên trái" icon={<ArrowLeftToLine className="size-4" />} position={`bên trái cột "${col.header}"`} onAdd={(n) => st.addColumn(col.id, "left", n)} />
          <AddCountButton kind="col" label="Thêm bên phải" icon={<ArrowRightToLine className="size-4" />} position={`bên phải cột "${col.header}"`} onAdd={(n) => st.addColumn(col.id, "right", n)} />
          <Button size="sm" disabled={index === 0} onClick={() => st.moveColumn(col.id, -1)}>
            <ArrowLeft className="size-4" /> Chuyển sang trái
          </Button>
          <Button size="sm" disabled={index === doc.columns.length - 1} onClick={() => st.moveColumn(col.id, 1)}>
            <ArrowRight className="size-4" /> Chuyển sang phải
          </Button>
        </div>
        <Button
          variant="danger"
          size="sm"
          disabled={doc.columns.length <= 1}
          onClick={() => {
            st.deleteColumn(col.id);
            toast.info("Đã xóa cột.", { label: "Hoàn tác", run: st.undo });
          }}
        >
          <Trash2 className="size-4" /> Xóa cột
        </Button>
        {doc.columns.length <= 1 && <p className="text-xs text-muted">Bảng cần giữ lại ít nhất một cột.</p>}
      </Group>
    </div>
  );
}
