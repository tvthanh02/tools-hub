import { ArrowRight, Check } from "lucide-react";
import { FEATURED_TEMPLATE, SECONDARY_TEMPLATES } from "@/data/templates";
import { Button } from "@/components/ui/controls";
import { TemplateCard, TemplateThumb } from "./TemplateCard";

const FEATURE_POINTS = [
  "Thêm, xóa, đổi tên và sắp xếp lại cột",
  "Định dạng toàn bảng, từng hàng và từng cột",
  "Gộp ô tiêu đề, hàng tổng kết, hàng ghi chú",
];

export function TemplateGallery({ onUse }: { onUse: (id: string) => void }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid max-w-2xl gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Thư viện mẫu</h1>
        <p className="text-base leading-relaxed text-muted">
          Bắt đầu từ một cấu trúc có sẵn, sau đó tùy chỉnh màu sắc, hàng và cột rồi xuất file Excel.
        </p>
      </div>

      <section
        aria-labelledby="featured-title"
        className="mt-10 grid gap-8 overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12"
      >
        <div className="grid content-center gap-5">
          <span className="w-fit rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">Mẫu chủ đạo</span>
          <h2 id="featured-title" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {FEATURED_TEMPLATE.name}
          </h2>
          <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted">{FEATURED_TEMPLATE.description}</p>
          <ul className="grid gap-2.5">
            {FEATURE_POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-sm text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2.5} />
                {p}
              </li>
            ))}
          </ul>
          <div>
            <Button variant="primary" size="lg" onClick={() => onUse(FEATURED_TEMPLATE.id)}>
              Sử dụng mẫu <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
        <TemplateThumb template={FEATURED_TEMPLATE} height={190} />
      </section>

      <section aria-labelledby="more-title" className="mt-14">
        <h2 id="more-title" className="text-xl font-semibold tracking-tight text-ink">
          Mẫu theo nhu cầu
        </h2>
        <p className="mt-1.5 text-[15px] text-muted">Sáu cấu trúc phổ biến, dùng chung một bộ công cụ tùy chỉnh.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {SECONDARY_TEMPLATES.map((t) => (
            <TemplateCard key={t.id} template={t} onUse={onUse} />
          ))}
        </div>
      </section>
    </div>
  );
}
