import { MediaNotFoundError, readMedia } from "@/lib/minio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await context.params;
  const key = parts.map((part) => decodeURIComponent(part)).join("/");

  try {
    const media = await readMedia(key);
    const body = new ArrayBuffer(media.bytes.byteLength);
    new Uint8Array(body).set(media.bytes);
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": media.contentType,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Media-Source": media.source,
      },
    });
  } catch (error) {
    if (error instanceof MediaNotFoundError) {
      return Response.json({ error: "Image not found." }, { status: 404 });
    }
    const message = error instanceof Error ? error.message : "Could not load image.";
    return Response.json({ error: message }, { status: 502 });
  }
}
