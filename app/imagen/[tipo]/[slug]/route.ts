import { readFile } from "node:fs/promises";
import { fotoDe, rutaImagen } from "@/lib/diputados";

const TIPO: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

export async function GET(_: Request, { params }: { params: Promise<{ tipo: string; slug: string }> }) {
  const { tipo, slug } = await params;
  const ruta = rutaImagen(tipo, slug);
  if (!ruta || (tipo === "fotos" && !fotoDe(slug))) return new Response("No encontrada", { status: 404 });
  return new Response(new Uint8Array(await readFile(ruta)), {
    headers: { "Content-Type": TIPO[ruta.split(".").pop()!], "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" },
  });
}
