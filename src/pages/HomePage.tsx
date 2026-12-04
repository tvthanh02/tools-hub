import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Clock, Eye, Laptop } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Logo } from "@/components/layout/Logo";
import { Reveal } from "@/components/layout/Reveal";
import { HeroArt } from "@/components/home/HeroArt";
import { Omnibox } from "@/components/home/Omnibox";
import { ToolBento } from "@/components/home/ToolBento";
import { TOOLS, getTool } from "@/data/tools";
import { getRecent, recordRecent } from "@/lib/recent-tools";

const PROMISES = [
  { icon: BadgeCheck, title: "Miễn phí, không tài khoản", text: "Mở lên là dùng. Không đăng ký, không quảng cáo chen ngang." },
  { icon: Laptop, title: "Ưu tiên chạy trên trình duyệt", text: "Dữ liệu ở lại máy bạn. Công cụ nào cần máy chủ đều có nhãn ghi rõ." },
  { icon: Eye, title: "Minh bạch", text: "Không lưu link, không lưu file bạn xử lý. Mỗi công cụ chỉ làm đúng một việc." },
];

export default function HomePage() {
  const reduce = useReducedMotion();
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    document.title = "Tool Hubs - Công cụ tiện ích trực tuyến";
    setRecent(getRecent());
  }, []);

  const recentTools = recent.map(getTool).filter((t): t is NonNullable<typeof t> => !!t);

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <div aria-hidden className="bg-dots pointer-events-none absolute inset-x-0 top-0 h-[44rem]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(50%_55%_at_12%_0%,var(--accent-soft),transparent_70%)]"
      />

      <div className="relative">
        <AppHeader />

        <main>
          {/* Hero */}
          <section className="mx-auto grid max-w-7xl gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:pb-24">
            <div className="grid content-center gap-7">
              <motion.p
                {...rise(0)}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[13px] font-medium text-muted"
              >
                <span className="size-1.5 rounded-full bg-accent" /> {TOOLS.length} công cụ, mở là dùng ngay
              </motion.p>
              <motion.h1
                {...rise(0.06)}
                className="text-[2.6rem] leading-[1.06] font-semibold tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]"
              >
                Việc vặt hằng ngày,
                <br />
                <span className="text-accent">xong trong vài giây.</span>
              </motion.h1>
              <motion.p {...rise(0.12)} className="max-w-[48ch] text-base leading-relaxed text-muted sm:text-lg">
                Bộ công cụ gọn nhẹ cho những việc bạn hay làm: dựng bảng Excel, tải video, và nhiều thứ nữa. Không rườm rà.
              </motion.p>

              <motion.div {...rise(0.18)} className="grid gap-4">
                <Omnibox tools={TOOLS} />
                {recentTools.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-faint">
                      <Clock className="size-3.5" /> Dùng gần đây
                    </span>
                    {recentTools.map((t) => (
                      <Link
                        key={t.id}
                        to={t.to}
                        onClick={() => recordRecent(t.id)}
                        className={`tone-${t.tone} inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:border-tone hover:bg-tone-soft`}
                      >
                        <t.icon className="size-3.5 text-tone" /> {t.name}
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            <motion.div {...rise(0.24)}>
              <HeroArt />
            </motion.div>
          </section>

          {/* Công cụ */}
          <section id="cong-cu" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 sm:px-6">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div className="grid gap-1.5">
                <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Tất cả công cụ</h2>
                <p className="text-sm text-muted">Chọn một công cụ để bắt đầu.</p>
              </div>
            </div>
            <Reveal>
              <ToolBento tools={TOOLS} />
            </Reveal>
          </section>

          {/* Cam kết */}
          <section className="border-y border-line bg-surface">
            <ul className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 md:gap-10">
              {PROMISES.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <p.icon className="size-5" />
                  </span>
                  <div className="grid gap-1">
                    <h3 className="text-[15px] font-semibold text-ink">{p.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer>
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
            <Logo />
            <nav aria-label="Công cụ" className="flex flex-wrap gap-x-6 gap-y-2">
              {TOOLS.map((t) => (
                <Link key={t.id} to={t.to} className="text-[13px] text-muted transition-colors hover:text-ink">
                  {t.name}
                </Link>
              ))}
            </nav>
            <p className="text-[13px] text-faint">© {new Date().getFullYear()} Tool Hubs</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
