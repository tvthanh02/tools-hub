import { Check, Info, Minus } from "lucide-react";

type Cell = { ok: boolean; text: string };

const ROWS: { label: string; xlsx: Cell; csv: Cell }[] = [
  { label: "Màu sắc, font chữ, viền", xlsx: { ok: true, text: "Giữ nguyên" }, csv: { ok: false, text: "Mất hết" } },
  { label: "Gộp ô, cố định hàng, bộ lọc", xlsx: { ok: true, text: "Giữ nguyên" }, csv: { ok: false, text: "Không lưu được" } },
  { label: "Định dạng tiền, ngày, phần trăm", xlsx: { ok: true, text: "Có" }, csv: { ok: false, text: "Chỉ là chữ thuần" } },
  { label: "Nhiều sheet trong một file", xlsx: { ok: true, text: "Có" }, csv: { ok: false, text: "Mỗi file một bảng" } },
  { label: "Dung lượng", xlsx: { ok: true, text: "Lớn hơn một chút" }, csv: { ok: true, text: "Rất nhẹ" } },
  { label: "Mở được bằng", xlsx: { ok: true, text: "Excel, Google Sheets" }, csv: { ok: true, text: "Excel, Notepad, mọi phần mềm" } },
];

function Mark({ cell }: { cell: Cell }) {
  return (
    <span className="flex items-start gap-1.5">
      {cell.ok ? (
        <Check aria-label="Có" className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2.5} />
      ) : (
        <Minus aria-label="Không" className="mt-0.5 size-4 shrink-0 text-faint" strokeWidth={2.5} />
      )}
      <span>{cell.text}</span>
    </span>
  );
}

export function FormatCompare() {
  return (
    <section aria-labelledby="fmt-compare" className="grid gap-3 rounded-xl border border-line bg-bg p-4">
      <h3 id="fmt-compare" className="text-sm font-semibold text-ink">
        File .xlsx và .csv khác nhau thế nào?
      </h3>

      <div className="flex gap-2.5 rounded-lg bg-accent-soft px-3.5 py-3 text-[13px] leading-relaxed text-ink">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" />
        <p>
          <strong className="font-semibold">Excel thường dùng file .xlsx</strong> (định dạng mặc định từ Excel 2007). Chọn .xlsx nếu bạn cần giữ
          màu sắc và định dạng. File .csv là văn bản thuần, thường dùng để chuyển dữ liệu giữa các phần mềm hoặc hệ thống.
        </p>
      </div>

      <div className="scroll-thin overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-xs text-faint">
              <th scope="col" className="py-2 pr-3 font-medium" />
              <th scope="col" className="px-3 py-2 font-semibold text-ink">.xlsx</th>
              <th scope="col" className="px-3 py-2 font-semibold text-ink">.csv</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-t border-line align-top">
                <th scope="row" className="py-2.5 pr-3 font-normal text-muted">
                  {r.label}
                </th>
                <td className="px-3 py-2.5 text-ink">
                  <Mark cell={r.xlsx} />
                </td>
                <td className="px-3 py-2.5 text-ink">
                  <Mark cell={r.csv} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
