import { readPhoto } from "@/features/admin/photo-storage";

type Context = { params: Promise<{ name: string }> };

export async function GET(_: Request, { params }: Context) {
  const { name } = await params;
  const photo = await readPhoto(name);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.bytes, {
    headers: { "Content-Type": photo.contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
