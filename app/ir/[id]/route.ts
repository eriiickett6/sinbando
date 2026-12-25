import { ipDe } from "@/lib/ip";
import { permitir } from "@/lib/limite";
import { apuntarClic, patrocinios } from "@/lib/patrocinios";

export const dynamic = "force-dynamic";

// Salida hacia un anunciante. Solo redirige a direcciones de patrocinios.json, nunca a una que venga en la petición.
export async function GET(peticion: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = patrocinios().find((x) => x.id === id);
  if (!p) return new Response("No encontrado", { status: 404 });
  if (permitir(`clic:${ipDe(peticion.headers)}:${id}`, 3, 60 * 60 * 1000)) apuntarClic(id);
  return new Response(null, { status: 302, headers: { Location: p.url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
