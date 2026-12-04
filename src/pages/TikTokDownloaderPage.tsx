import { useEffect, useState, type FormEvent } from "react";
import { ClipboardPaste, Download, Loader2, ShieldAlert, Video } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Button, TextInput } from "@/components/ui/controls";
import { toast } from "@/store/toast-store";

interface VideoResult {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  duration: number;
  downloadUrl: string;
}

function formatDuration(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

async function fetchVideo(url: string): Promise<VideoResult> {
  let res: Response;
  try {
    res = await fetch(`/api/tiktok?url=${encodeURIComponent(url)}`);
  } catch {
    throw new Error("Không kết nối được máy chủ. Vui lòng kiểm tra mạng.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? "Đã có lỗi xảy ra, vui lòng thử lại.");
  return body as VideoResult;
}

export default function TikTokDownloaderPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoResult | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    document.title = "Tải video TikTok không logo - Tool Hubs";
  }, []);

  async function analyze(e?: FormEvent) {
    e?.preventDefault();
    const value = input.trim();
    if (!value || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setCoverFailed(false);
    try {
      setResult(await fetchVideo(value));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  async function paste() {
    try {
      setInput(await navigator.clipboard.readText());
    } catch {
      toast.info("Trình duyệt không cho đọc clipboard, hãy dán thủ công bằng Ctrl+V.");
    }
  }

  return (
    <div className="min-h-[100dvh]">
      <AppHeader back />
      <main className="mx-auto grid max-w-2xl gap-8 px-4 pt-12 pb-24 sm:px-6 sm:pt-16">
        <div className="grid gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Tải video TikTok không logo</h1>
          <p className="text-muted">Dán link video, xem trước rồi tải file MP4 về máy.</p>
        </div>

        <form onSubmit={analyze} className="grid gap-3">
          <label htmlFor="tiktok-url" className="text-sm font-medium text-ink">
            Link video TikTok
          </label>
          <div className="flex gap-2">
            <TextInput
              id="tiktok-url"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="https://www.tiktok.com/@user/video/..."
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
            />
            <Button onClick={paste} aria-label="Dán từ clipboard" title="Dán từ clipboard">
              <ClipboardPaste className="size-4" />
            </Button>
          </div>
          <Button type="submit" variant="primary" size="lg" disabled={!input.trim() || loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Video className="size-4" />}
            {loading ? "Đang phân tích..." : "Phân tích video"}
          </Button>
        </form>

        {error && (
          <p role="alert" className="rounded-xl border border-line-strong bg-surface p-4 text-sm text-danger">
            {error}
          </p>
        )}

        {result && (
          <section className="grid gap-4 rounded-2xl border border-line-strong bg-surface p-4 sm:grid-cols-[9rem_1fr] sm:p-5">
            <div className="grid aspect-[9/16] w-36 place-items-center overflow-hidden rounded-xl bg-surface-2 max-sm:mx-auto">
              {result.cover && !coverFailed ? (
                <img
                  src={result.cover}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="size-full object-cover"
                />
              ) : (
                <Video className="size-8 text-faint" />
              )}
            </div>
            <div className="grid content-between gap-4">
              <div className="grid gap-1.5">
                <p className="text-sm font-medium text-accent">@{result.author}</p>
                <p className="line-clamp-4 text-sm leading-relaxed text-ink">{result.title}</p>
                {result.duration > 0 && <p className="text-[13px] text-faint">Thời lượng {formatDuration(result.duration)}</p>}
              </div>
              <a
                href={result.downloadUrl}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15px] font-medium text-accent-fg shadow-sm transition-colors hover:bg-accent-hover"
              >
                <Download className="size-4" /> Tải video MP4
              </a>
            </div>
          </section>
        )}

        <aside className="flex gap-3 rounded-xl bg-surface-2 p-4 text-[13px] leading-relaxed text-muted">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <p>
            Link bạn dán được gửi tới máy chủ của Tool Hubs để lấy video, không lưu lại. Chỉ tải nội dung của chính bạn hoặc
            nội dung bạn được phép sử dụng, và tôn trọng bản quyền của tác giả.
          </p>
        </aside>
      </main>
    </div>
  );
}
