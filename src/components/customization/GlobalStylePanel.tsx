import { RotateCcw } from "lucide-react";
import { FONT_OPTIONS, FONT_SIZES } from "@/data/themes";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { toast } from "@/store/toast-store";
import { ColorField, Field, Group, NumberInput, SelectInput, Switch, Button } from "@/components/ui/controls";
import { EXCEL_HELP } from "@/data/excel-help";
import { ThemePicker } from "./ThemePicker";

export function GlobalStylePanel() {
  const theme = useSpreadsheet((s) => s.doc.theme);
  const patch = useSpreadsheet((s) => s.patchTheme);
  const reset = useSpreadsheet((s) => s.resetToDefault);
  const undo = useSpreadsheet((s) => s.undo);

  return (
    <div>
      <Group title="Bộ phối màu nhanh">
        <ThemePicker />
        <p className="text-xs leading-relaxed text-muted">Chọn một bộ màu rồi vẫn có thể chỉnh từng màu bên dưới.</p>
      </Group>

      <Group title="Tiêu đề">
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Màu nền tiêu đề" value={theme.headerBackground} onChange={(v) => patch({ headerBackground: v })} />
          <ColorField label="Màu chữ tiêu đề" value={theme.headerTextColor} onChange={(v) => patch({ headerTextColor: v })} />
        </div>
        <Switch label="In đậm tiêu đề" help={EXCEL_HELP.boldHeader} checked={theme.boldHeader} onChange={(v) => patch({ boldHeader: v })} />
      </Group>

      <Group title="Hàng dữ liệu">
        <Switch
          label="Màu xen kẽ các hàng"
          help={EXCEL_HELP.alternateRows}
          checked={theme.alternateRows}
          onChange={(v) => patch({ alternateRows: v })}
        />
        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Màu hàng lẻ" value={theme.oddRowColor} onChange={(v) => patch({ oddRowColor: v })} disabled={!theme.alternateRows} />
          <ColorField label="Màu hàng chẵn" value={theme.evenRowColor} onChange={(v) => patch({ evenRowColor: v })} disabled={!theme.alternateRows} />
        </div>
      </Group>

      <Group title="Đường viền">
        <Switch label="Đường viền ô" help={EXCEL_HELP.borders} checked={theme.borders} onChange={(v) => patch({ borders: v })} />
        <Switch label="Viền ngoài bảng" help={EXCEL_HELP.outerBorder} checked={theme.outerBorder} onChange={(v) => patch({ outerBorder: v })} />
      </Group>

      <Group title="Chữ và kích thước">
        <Field label="Font chữ" htmlFor="g-font">
          <SelectInput id="g-font" value={theme.fontFamily} onChange={(e) => patch({ fontFamily: e.target.value })}>
            {FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </SelectInput>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Cỡ chữ" htmlFor="g-size">
            <SelectInput id="g-size" value={theme.fontSize} onChange={(e) => patch({ fontSize: Number(e.target.value) })}>
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} pt
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Chiều cao hàng" htmlFor="g-height">
            <NumberInput id="g-height" value={theme.defaultRowHeight} min={18} max={80} suffix="px" onChange={(v) => patch({ defaultRowHeight: v })} />
          </Field>
        </div>
      </Group>

      <Group title="Thiết lập cho file XLSX">
        <Switch
          label="Cố định hàng tiêu đề"
          help={EXCEL_HELP.freezeHeader}
          description="Hàng đầu luôn hiện khi cuộn xuống. Chỉ áp dụng cho .xlsx."
          checked={theme.freezeHeader}
          onChange={(v) => patch({ freezeHeader: v })}
        />
        <Switch
          label="Bộ lọc dữ liệu"
          help={EXCEL_HELP.autoFilter}
          description="Thêm nút lọc vào hàng tiêu đề. Chỉ áp dụng cho .xlsx."
          checked={theme.autoFilter}
          onChange={(v) => patch({ autoFilter: v })}
        />
      </Group>

      <Group title="Khác">
        <Button
          variant="secondary"
          onClick={() => {
            reset();
            toast.info("Đã khôi phục thiết kế mặc định của mẫu.", { label: "Hoàn tác", run: undo });
          }}
        >
          <RotateCcw className="size-4" /> Khôi phục mặc định
        </Button>
      </Group>
    </div>
  );
}
