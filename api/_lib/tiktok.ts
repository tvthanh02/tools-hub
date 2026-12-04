/**
 * Lấy thông tin và luồng video TikTok không logo.
 *
 * Nguyên tắc an toàn:
 *  - Client chỉ gửi link TikTok. Server tự resolve ra link CDN, không bao giờ nhận URL CDN từ client.
 *  - Mọi chặng (kể cả redirect) đều phải là HTTPS và thuộc danh sách tên miền cho phép.
 */

export class TikTokError extends Error {
  constructor(
    public code: "INVALID_URL" | "NOT_FOUND" | "PRIVATE" | "UNSUPPORTED" | "UPSTREAM" | "TOO_LARGE" | "RATE_LIMITED",
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export interface VideoInfo {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  duration: number;
  /** Link video trên CDN, chỉ dùng phía server. */
  mediaUrl: string;
  /** Cookie TikTok cấp khi tải trang, CDN yêu cầu kèm theo. */
  cookie: string;
}

const PAGE_HOST_SUFFIXES = ["tiktok.com"];
const MEDIA_HOST_SUFFIXES = [
  "tiktok.com",
  "tiktokcdn.com",
  "tiktokcdn-us.com",
  "tiktokv.com",
  "tiktokv.us",
  "byteoversea.com",
  "ibytedtos.com",
  "muscdn.com",
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 12_000;
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

function hostAllowed(hostname: string, suffixes: string[]) {
  const h = hostname.toLowerCase();
  return suffixes.some((s) => h === s || h.endsWith("." + s));
}

/** Chấp nhận cả đoạn văn có chứa link (người dùng hay dán nguyên câu chia sẻ). */
export function parseTikTokUrl(raw: string): URL {
  const m = raw.match(/https?:\/\/[^\s]+|(?:www\.|vm\.|vt\.|m\.)?tiktok\.com\/[^\s]+/i);
  if (!m) throw new TikTokError("INVALID_URL", "Không tìm thấy link TikTok trong nội dung đã dán.");
  const candidate = /^https?:\/\//i.test(m[0]) ? m[0] : "https://" + m[0];
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new TikTokError("INVALID_URL", "Link không hợp lệ.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new TikTokError("INVALID_URL", "Link không hợp lệ.");
  }
  if (!hostAllowed(url.hostname, PAGE_HOST_SUFFIXES)) {
    throw new TikTokError("INVALID_URL", "Đây không phải link TikTok.");
  }
  url.protocol = "https:";
  url.port = "";
  url.username = "";
  url.password = "";
  return url;
}

/** Tự theo dõi redirect để kiểm tra từng chặng, đồng thời gom cookie. */
async function guardedFetch(
  start: URL,
  suffixes: string[],
  headers: Record<string, string>,
  cookies: Map<string, string>,
): Promise<Response> {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (url.protocol !== "https:" || !hostAllowed(url.hostname, suffixes)) {
      throw new TikTokError("UPSTREAM", "Nguồn video không hợp lệ.", 502);
    }
    const cookieHeader = [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { ...headers, ...(cookieHeader ? { cookie: cookieHeader } : {}) },
      });
    } catch {
      throw new TikTokError("UPSTREAM", "Không kết nối được tới TikTok. Vui lòng thử lại.", 502);
    }
    for (const sc of res.headers.getSetCookie?.() ?? []) {
      const [pair] = sc.split(";");
      const i = pair.indexOf("=");
      if (i > 0) cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      await res.body?.cancel();
      if (!loc) throw new TikTokError("UPSTREAM", "TikTok trả về chuyển hướng không hợp lệ.", 502);
      url = new URL(loc, url);
      continue;
    }
    return res;
  }
  throw new TikTokError("UPSTREAM", "Link bị chuyển hướng quá nhiều lần.", 502);
}

interface RawItem {
  id?: string;
  desc?: string;
  author?: { uniqueId?: string; nickname?: string };
  imagePost?: unknown;
  video?: {
    duration?: number;
    cover?: string;
    originCover?: string;
    playAddr?: string;
    bitrateInfo?: { PlayAddr?: { UrlList?: string[] } }[];
  };
}

function extractItem(html: string): { item: RawItem | null; statusCode: number | null } {
  const m = html.match(
    /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application\/json">([\s\S]*?)<\/script>/,
  );
  if (!m) return { item: null, statusCode: null };
  try {
    const data = JSON.parse(m[1]);
    const detail = data?.__DEFAULT_SCOPE__?.["webapp.video-detail"];
    return { item: detail?.itemInfo?.itemStruct ?? null, statusCode: detail?.statusCode ?? null };
  } catch {
    return { item: null, statusCode: null };
  }
}

export async function resolveVideo(raw: string): Promise<VideoInfo> {
  const cookies = new Map<string, string>();
  const res = await guardedFetch(
    parseTikTokUrl(raw),
    PAGE_HOST_SUFFIXES,
    { "user-agent": UA, accept: "text/html,application/xhtml+xml", "accept-language": "en-US,en;q=0.9" },
    cookies,
  );
  if (!res.ok) throw new TikTokError("UPSTREAM", `TikTok trả về lỗi ${res.status}.`, 502);

  const html = await res.text();
  if (html.includes("_wafchallengeid")) {
    throw new TikTokError("UPSTREAM", "TikTok đang chặn truy cập tự động từ máy chủ. Vui lòng thử lại sau.", 503);
  }
  const { item, statusCode } = extractItem(html);
  if (statusCode === 10204 || statusCode === 10216) {
    throw new TikTokError("NOT_FOUND", "Video không tồn tại hoặc đã bị xóa.", 404);
  }
  if (statusCode === 10222 || statusCode === 10231) {
    throw new TikTokError("PRIVATE", "Video ở chế độ riêng tư hoặc bị giới hạn khu vực.", 403);
  }
  if (!item?.id) {
    throw new TikTokError(
      "UPSTREAM",
      "Không đọc được dữ liệu video. Link có thể không phải một video, hoặc TikTok vừa đổi cấu trúc trang.",
      502,
    );
  }
  if (item.imagePost) {
    throw new TikTokError("UNSUPPORTED", "Đây là bài đăng dạng ảnh, công cụ hiện chỉ hỗ trợ video.", 422);
  }

  // playAddr của bản web là luồng không đóng logo. Cố ý không dùng downloadAddr vì đó là bản có logo.
  const v = item.video;
  const mediaUrl = v?.playAddr || v?.bitrateInfo?.[0]?.PlayAddr?.UrlList?.[0];
  if (!mediaUrl) throw new TikTokError("UPSTREAM", "Không tìm thấy luồng video.", 502);

  return {
    id: item.id,
    title: item.desc?.trim() || "Video TikTok",
    author: item.author?.uniqueId || item.author?.nickname || "tiktok",
    cover: v?.cover || v?.originCover || null,
    duration: v?.duration ?? 0,
    mediaUrl,
    cookie: [...cookies].map(([k, val]) => `${k}=${val}`).join("; "),
  };
}

/** Mở luồng video từ CDN. Chỉ chạy với URL do chính server vừa lấy được ở resolveVideo. */
export async function openMedia(info: VideoInfo): Promise<Response> {
  let target: URL;
  try {
    target = new URL(info.mediaUrl);
  } catch {
    throw new TikTokError("UPSTREAM", "Link video không hợp lệ.", 502);
  }
  const cookies = new Map<string, string>();
  for (const part of info.cookie.split("; ")) {
    const i = part.indexOf("=");
    if (i > 0) cookies.set(part.slice(0, i), part.slice(i + 1));
  }
  const res = await guardedFetch(
    target,
    MEDIA_HOST_SUFFIXES,
    { "user-agent": UA, referer: "https://www.tiktok.com/", accept: "*/*" },
    cookies,
  );
  if (!res.ok || !res.body) {
    throw new TikTokError("UPSTREAM", `Không tải được video (mã ${res.status}).`, 502);
  }
  const len = Number(res.headers.get("content-length") ?? 0);
  if (len > MAX_VIDEO_BYTES) {
    await res.body.cancel();
    throw new TikTokError("TOO_LARGE", "Video quá lớn để tải qua công cụ này.", 413);
  }
  return res;
}

/** Tên file chỉ gồm ký tự ASCII an toàn, tránh chèn header. */
export function safeFileName(info: VideoInfo) {
  const author = info.author.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 30) || "tiktok";
  return `tiktok-${author}-${info.id.replace(/\D/g, "")}.mp4`;
}

/* ---------- Giới hạn tần suất (best-effort, theo từng instance) ---------- */

const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;

export function rateLimit(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    throw new TikTokError("RATE_LIMITED", "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.", 429);
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
}

export function errorResponse(e: unknown) {
  const err = e instanceof TikTokError ? e : new TikTokError("UPSTREAM", "Đã có lỗi không mong muốn.", 500);
  return Response.json({ error: err.code, message: err.message }, { status: err.status, headers: { "cache-control": "no-store" } });
}
