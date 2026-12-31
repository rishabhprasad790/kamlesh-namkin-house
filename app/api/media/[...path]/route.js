import { readUpload } from "@/lib/storage";

/* GET /api/media/<file> → serves photos uploaded through the admin panel
   from data/uploads/ (with path-traversal protection). */

export async function GET(request, { params }) {
  const { path: parts } = await params;
  const file = Array.isArray(parts) ? parts.join("/") : String(parts);
  const media = readUpload(file);
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(media.buffer, {
    headers: {
      "Content-Type": media.type,
      "Cache-Control": "no-store",
    },
  });
}
