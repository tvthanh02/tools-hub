import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

/** `back` hiện nút quay về trang chủ (dùng trong trang công cụ). */
export function AppHeader({ back = false }: { back?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          {back && (
            <Link
              to="/"
              className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" /> Tất cả công cụ
            </Link>
          )}
        </div>
        <nav className="flex items-center gap-1.5" aria-label="Điều hướng chính">
          {!back && (
            <a href="/#cong-cu" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:block">
              Công cụ
            </a>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
