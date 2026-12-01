import { useState, type ReactNode } from "react";
import { Modal } from "./dialog";
import { Button, Field, NumberInput } from "./controls";

/** Nút mở hộp thoại nhập số lượng hàng/cột cần thêm. */
export function AddCountButton({
  label,
  icon,
  kind,
  position,
  onAdd,
  size = "sm",
}: {
  label: string;
  icon: ReactNode;
  kind: "row" | "col";
  /** Mô tả vị trí, ví dụ "phía trên hàng 3". */
  position?: string;
  onAdd: (count: number) => void;
  size?: "sm" | "md";
}) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(1);
  const noun = kind === "row" ? "hàng" : "cột";
  const max = kind === "row" ? 200 : 50;
  const quick = kind === "row" ? [1, 5, 10, 20] : [1, 2, 3, 5];

  const submit = () => {
    onAdd(Math.min(max, Math.max(1, Math.floor(count) || 1)));
    setOpen(false);
    setCount(1);
  };

  return (
    <>
      <Button size={size} onClick={() => setOpen(true)}>
        {icon} {label}
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={`Thêm ${noun}`}
        description={position ? `Các ${noun} mới sẽ được thêm ${position}.` : `Nhập số ${noun} muốn thêm vào bảng.`}
        width="max-w-sm"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Hủy</Button>
            <Button variant="primary" onClick={submit}>
              Thêm {count > 1 ? `${Math.min(max, count)} ` : ""}
              {noun}
            </Button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="grid gap-4"
        >
          <Field label={`Số ${noun} cần thêm`} htmlFor="add-count" hint={`Tối đa ${max} ${noun} mỗi lần.`}>
            <NumberInput id="add-count" value={count} min={1} max={max} onChange={setCount} />
          </Field>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn nhanh số lượng">
            {quick.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setCount(q)}
                className={`h-8 min-w-12 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                  count === q ? "border-accent bg-accent-soft text-accent" : "border-line-strong text-muted hover:border-faint hover:text-ink"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
          <button type="submit" className="sr-only">
            Thêm
          </button>
        </form>
      </Modal>
    </>
  );
}
