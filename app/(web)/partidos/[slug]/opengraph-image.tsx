import { partidoPorSlug, todosLosCasos } from "@/lib/consultas";
import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Ficha del partido en Sin Bando";
export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const p = partidoPorSlug((await params).slug);
  if (!p) return tarjeta({ titulo: "Partidos", pie: "Sin Bando" });
  return tarjeta({ titulo: p.nombre, pie: `${todosLosCasos({ partido: p.slug }).length} casos en la web, qué vota y qué propone`, sello: p.siglas });
}
