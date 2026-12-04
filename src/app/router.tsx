import { Suspense, lazy } from "react";
import { Link, Outlet, ScrollRestoration, createBrowserRouter } from "react-router-dom";
import { ToastHost } from "@/components/ui/ToastHost";
import HomePage from "@/pages/HomePage";

const ExcelTemplatePage = lazy(() => import("@/pages/ExcelTemplatePage"));
const TikTokDownloaderPage = lazy(() => import("@/pages/TikTokDownloaderPage"));

function RootLayout() {
  return (
    <>
      <Suspense
        fallback={
          <div className="grid min-h-[100dvh] place-items-center text-sm text-muted" role="status">
            Đang tải công cụ...
          </div>
        }
      >
        <Outlet />
      </Suspense>
      <ToastHost />
      <ScrollRestoration />
    </>
  );
}

function NotFound() {
  return (
    <div className="grid min-h-[100dvh] place-items-center px-4 text-center">
      <div className="grid gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Không tìm thấy trang</h1>
        <p className="text-muted">Đường dẫn này không tồn tại hoặc đã được chuyển đi.</p>
        <Link to="/" className="mx-auto inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/tools/excel-template", element: <ExcelTemplatePage /> },
      { path: "/tools/tiktok-downloader", element: <TikTokDownloaderPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
