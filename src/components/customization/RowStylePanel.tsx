import { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Italic,
  MousePointerClick,
  Trash2,
  Rows3,
} from "lucide-react";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { toast } from "@/store/toast-store";
import {
  ROW_TYPE_DEFAULTS,
  ROW_TYPE_HINTS,
  ROW_TYPE_LABELS,
  ROW_TYPES,
  filledCellCount,
  visibleColumns,
} from "@/lib/spreadsheet-styles";
import type { BorderStyle, RowType } from "@/types/spreadsheet";
import { Button, ColorField, Field, Group, NumberInput, SelectInput, Segmented, Switch, TextInput, ToggleButton } from "@/components/ui/controls";
import { AddCountButton } from "@/components/ui/AddCountButton";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EXCEL_HELP } from "@/data/excel-help";
import { FONT_SIZES } from "@/data/themes";

export function EmptyHint({ icon, title, body }: { icon: "row" | "col"; title: string; body: string }) {
  return (
    <div className="mt-2 grid place-items-center gap-3 rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
        {icon === "row" ? <Rows3 className="size-5" /> : <MousePointerClick className="size-5" />}
      </span>
      <div className="grid gap-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-[13px] leading-relaxed text-muted">{body}</p>
      </div>
    </div>
  );
}

const BORDER_OPTIONS: { value: BorderStyle | "auto"; label: string }[] = [
  { value: "auto", label: "Theo bảng" },
  { value: "none", label: "Không viền" },
  { value: "thin", label: "Mảnh" },
  { value: "medium", label: "Vừa" },
  { value: "thick", label: "Đậm" },
];

export function RowStylePanel() {
  const selection = useSpreadsheet((s) => s.selection);
  const doc = useSpreadsheet((s) => s.doc);
  const st = useSpreadsheet();
  const [pending, setPending] = useState<RowType | "merge" | null>(null);

  const row = selection?.kind === "row" ? doc.rows.find((r) => r.id === selection.id) : undefined;
  if (!row) {
    return (
      <EmptyHint
        icon="row"
        title="Chưa chọn hàng nào"
        body="Nhấn vào số thứ tự hoặc một hàng trong bảng xem trước để định dạng riêng hàng đó."
      />
    );
  }

  const index = doc.rows.findIndex((r) => r.id === row.id);
  const style = row.style ?? {};
  const cols = visibleColumns(doc);
  const filled = filledCellCount(row, cols);
  const firstCol = cols[0];
  const canMerge = row.type !== "normal" && cols.length > 1;
  const patch = (p: Parameters<typeof st.patchRowStyle>[1], key?: string) => st.patchRowStyle(row.id, p, key);

  const applyType = (type: RowType) => {
    const def = ROW_TYPE_DEFAULTS[type];
    if (def.style?.mergeAcross && filled > 1) {
      setPending(type);
      return;
    }
    st.setRowType(row.id, type);
  };

  const setMerge = (on: boolean) => {
    if (on && filled > 1) {
      setPending("merge");
      return;
    }
    patch({ mergeAcross: on });
  };

  const confirmPending = () => {
    if (pending === "merge") patch({ mergeAcross: true });
    else if (pending) st.setRowType(row.id, pending);
    setPending(null);
  };
  const cancelPending = () => {
    // Giữ nguyên dữ liệu: vẫn đổi loại hàng nhưng không gộp ô.
    if (pending && pending !== "merge") st.setRowType(row.id, pending, { allowMerge: false });
    setPending(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-ink">Hàng {index + 1}</h2>
          <p className="text-xs text-muted">{ROW_TYPE_LABELS[row.type]}</p>
        </div>
      </div>

      <Group title="Loại hàng">
        <div role="radiogroup" aria-label="Loại hàng" className="grid grid-cols-2 gap-2">
          {ROW_TYPES.map((t) => {
            const on = row.type === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => applyType(t)}
                className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                  on ? "border-accent bg-accent-soft" : "border-line-strong bg-surface hover:border-faint"
                }`}
              >
                <span className={`block text-[13px] font-medium ${on ? "text-accent" : "text-ink"}`}>{ROW_TYPE_LABELS[t]}</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{ROW_TYPE_HINTS[t]}</span>
              </button>
            );
          })}
        </div>
        {row.type !== "normal" && firstCol && (
          <Field label="Nội dung hàng" htmlFor="row-text" hint={`Hiển thị ở cột "${firstCol.header}"${style.mergeAcross ? " và trải dài toàn hàng" : ""}.`}>
            <TextInput
              id="row-text"
              value={String(row.cells[firstCol.id] ?? "")}
              onChange={(e) => st.setRowCell(row.id, firstCol.id, e.target.value)}
              placeholder="Nhập nội dung"
            />
          </Field>
        )}
      </Group>

      <Group title="Màu sắc">
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Màu nền" value={style.backgroundColor} fallback="#FFFFFF" onChange={(v) => patch({ backgroundColor: v }, "bg")} onClear={() => patch({ backgroundColor: undefined })} />
          <ColorField label="Màu chữ" value={style.textColor} fallback="#18181B" onChange={(v) => patch({ textColor: v }, "fg")} onClear={() => patch({ textColor: undefined })} />
        </div>
      </Group>

      <Group title="Chữ">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Cỡ chữ" htmlFor="row-size">
            <SelectInput
              id="row-size"
              value={style.fontSize ?? ""}
              onChange={(e) => patch({ fontSize: e.target.value ? Number(e.target.value) : undefined })}
            >
              <option value="">Theo bảng</option>
              {FONT_SIZES.concat(20, 24).map((s) => (
                <option key={s} value={s}>
                  {s} pt
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Chiều cao" htmlFor="row-height">
            <NumberInput id="row-height" value={style.height ?? doc.theme.defaultRowHeight} min={18} max={120} suffix="px" onChange={(v) => patch({ height: v }, "h")} />
          </Field>
        </div>
        <div className="flex gap-2">
          <ToggleButton help={EXCEL_HELP.bold} label="In đậm" pressed={!!style.bold} onChange={(v) => patch({ bold: v || undefined })}>
            <Bold className="size-4" /> Đậm
          </ToggleButton>
          <ToggleButton help={EXCEL_HELP.italic} label="In nghiêng" pressed={!!style.italic} onChange={(v) => patch({ italic: v || undefined })}>
            <Italic className="size-4" /> Nghiêng
          </ToggleButton>
        </div>
        <Field label="Căn lề">
          <Segmented
            label="Căn lề"
            value={style.alignment}
            onChange={(v) => patch({ alignment: v })}
            options={[
              { value: "left", label: "Căn trái", icon: <AlignLeft className="size-4" /> },
              { value: "center", label: "Căn giữa", icon: <AlignCenter className="size-4" /> },
              { value: "right", label: "Căn phải", icon: <AlignRight className="size-4" /> },
            ]}
          />
        </Field>
      </Group>

      <Group title="Viền và gộp ô">
        <Field label="Kiểu viền hàng" htmlFor="row-border">
          <SelectInput
            id="row-border"
            value={style.borderStyle ?? "auto"}
            onChange={(e) => patch({ borderStyle: e.target.value === "auto" ? undefined : (e.target.value as BorderStyle) })}
          >
            {BORDER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Switch
          label="Gộp các ô trên hàng"
          help={EXCEL_HELP.merge}
          description={
            canMerge
              ? "Trải nội dung qua tất cả cột đang hiện."
              : row.type === "normal"
                ? "Chỉ dùng cho tiêu đề, nhóm, tổng kết, nổi bật hoặc ghi chú. Hãy đổi loại hàng trước."
                : "Cần ít nhất 2 cột đang hiện để gộp."
          }
          checked={!!style.mergeAcross && canMerge}
          disabled={!canMerge}
          onChange={setMerge}
        />
      </Group>

      <Group title="Thao tác">
        <div className="grid grid-cols-2 gap-2">
          <AddCountButton kind="row" label="Thêm phía trên" icon={<ArrowUp className="size-4" />} position={`phía trên hàng ${index + 1}`} onAdd={(n) => st.addRow(row.id, "above", n)} />
          <AddCountButton kind="row" label="Thêm phía dưới" icon={<ArrowDown className="size-4" />} position={`phía dưới hàng ${index + 1}`} onAdd={(n) => st.addRow(row.id, "below", n)} />
          <Button size="sm" onClick={() => st.duplicateRow(row.id)}>
            <Copy className="size-4" /> Nhân bản
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              st.deleteRow(row.id);
              toast.info("Đã xóa hàng.", { label: "Hoàn tác", run: st.undo });
            }}
          >
            <Trash2 className="size-4" /> Xóa
          </Button>
          <Button size="sm" disabled={index === 0} onClick={() => st.moveRow(row.id, -1)}>
            <ArrowUp className="size-4" /> Chuyển lên
          </Button>
          <Button size="sm" disabled={index === doc.rows.length - 1} onClick={() => st.moveRow(row.id, 1)}>
            <ArrowDown className="size-4" /> Chuyển xuống
          </Button>
        </div>
      </Group>

      <ConfirmDialog
        open={pending !== null}
        title="Gộp ô sẽ ẩn bớt nội dung"
        description={`Hàng này có ${filled} ô đang có nội dung. Sau khi gộp chỉ giữ lại nội dung của ô đầu tiên có dữ liệu. Các ô còn lại được giữ trong bảng nhưng sẽ không hiển thị và không xuất ra file.`}
        confirmLabel="Vẫn gộp ô"
        cancelLabel={pending === "merge" ? "Giữ nguyên" : "Đổi loại, không gộp"}
        onConfirm={confirmPending}
        onCancel={cancelPending}
      />
    </div>
  );
}
