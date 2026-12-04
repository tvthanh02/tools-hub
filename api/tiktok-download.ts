import { errorResponse, openMedia, rateLimit, resolveVideo, safeFileName } from "./_lib/tiktok.js";

/** GET /api/tiktok-download?url=<link TikTok> → stream MP4 không logo, trình duyệt tải thẳng về máy. */
export async function GET(request: Request): Promise<Response> {
  try {
    rateLimit(request);
    const raw = new URL(request.url).searchParams.get("url") ?? "";
    if (raw.length > 1000) return errorResponse(null);
    const info = await resolveVideo(raw);
    const media = await openMedia(info);

    const headers = new Headers({
      "content-type": "video/mp4",
      "content-disposition": `attachment; filename="${safeFileName(info)}"`,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    const len = media.headers.get("content-length");
    if (len) headers.set("content-length", len);
    return new Response(media.body, { headers });
  } catch (e) {
    return errorResponse(e);
  }
}
