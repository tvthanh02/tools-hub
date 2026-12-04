import { Download, Play, Check } from "lucide-react";

const ROWS = [
  ["1", "Nguyễn Minh Anh", "Kinh doanh", "Đang làm"],
  ["2", "Trần Quốc Bảo", "Kế toán", "Đang làm"],
  ["3", "Lê Thu Hà", "Nhân sự", "Nghỉ phép"],
  ["4", "Phạm Gia Huy", "Kỹ thuật", "Đang làm"],
];

/** Hình minh họa hero: hai thẻ chồng lên nhau, mô phỏng hai công cụ. Thuần CSS, không ảnh. */
export function HeroArt() {
  return (
    <div aria-hidden className="relative mx-auto hidden h-[27rem] w-full max-w-lg select-none lg:block">
      <div className="absolute inset-x-8 top-10 bottom-6 rounded-[2rem] bg-accent-soft blur-3xl" />

      {/* Thẻ bảng tính */}
      <div className="animate-float-a absolute top-4 left-0 w-[88%] overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-card motion-reduce:animate-none">
        <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="ml-3 text-[11px] font-medium text-faint">danh-sach-nhan-vien.xlsx</span>
        </div>
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="bg-accent text-accent-fg">
              {["STT", "Họ tên", "Phòng ban", "Trạng thái"].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-ink">
            {ROWS.map((r, i) => (
              <tr key={r[0]} className={i % 2 ? "bg-accent-soft" : "bg-surface"}>
                {r.map((c, j) => (
                  <td key={j} className="border-t border-line px-3 py-2 whitespace-nowrap">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Thẻ tải video */}
      <div className="tone-rose animate-float-b absolute right-0 bottom-0 w-[56%] rounded-2xl border border-line-strong bg-surface p-3.5 shadow-card motion-reduce:animate-none">
        <div className="flex gap-3">
          <div className="relative grid aspect-[9/14] w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-tone to-ink">
            <Play className="size-5 fill-white text-white" />
            <span className="absolute bottom-1 left-1 rounded bg-black/55 px-1 text-[8px] font-semibold text-white">0:23</span>
          </div>
          <div className="grid min-w-0 flex-1 content-between gap-2">
            <div className="grid gap-1.5">
              <span className="h-2 w-4/5 rounded-full bg-line-strong" />
              <span className="h-2 w-3/5 rounded-full bg-line" />
              <span className="mt-0.5 inline-flex w-fit items-center gap-1 rounded-full bg-tone-soft px-2 py-0.5 text-[10px] font-semibold text-tone">
                <Check className="size-2.5" strokeWidth={3} /> Không logo
              </span>
            </div>
            <div className="grid gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="animate-bar-fill h-full rounded-full bg-tone motion-reduce:animate-none motion-reduce:w-3/4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted">
                <Download className="size-3" /> video.mp4
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
