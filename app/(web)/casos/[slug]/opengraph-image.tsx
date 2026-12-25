import { casoPorSlug, nombresPartidos } from "@/lib/consultas";
import { ESTADOS } from "@/lib/estado";
import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Ficha del caso en Sin Bando";
const VERDE = new Set(["absuelto", "archivado", "sobreseido"]);
export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const c = casoPorSlug((await params).slug);
  if (!c) return tarjeta({ titulo: "Caso no encontrado", pie: "Sin Bando" });
  return tarjeta({ titulo: c.titulo, pie: `${nombresPartidos(c.partidos)}. ${c.tribunal.split(" (")[0]}`, sello: ESTADOS[c.estado].etiqueta, color: VERDE.has(c.estado) ? "#2e7d4f" : c.estado.startsWith("condena") ? "#a3171e" : "#1f5fa8" });
}
