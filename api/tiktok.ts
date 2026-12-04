import { errorResponse, rateLimit, resolveVideo } from "./_lib/tiktok.js";

/** GET /api/tiktok?url=<link TikTok> → thông tin video để xem trước. */
export async function GET(request: Request): Promise<Response> {
  try {
    rateLimit(request);
    const raw = new URL(request.url).searchParams.get("url") ?? "";
    if (raw.length > 1000) return errorResponse(null);
    const info = await resolveVideo(raw);
    return Response.json(
      {
        id: info.id,
        title: info.title,
        author: info.author,
        cover: info.cover,
        duration: info.duration,
        downloadUrl: `/api/tiktok-download?url=${encodeURIComponent(raw.trim())}`,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
