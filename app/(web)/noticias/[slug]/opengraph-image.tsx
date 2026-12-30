import { fechaLarga } from "@/lib/formato";
import { noticia } from "@/lib/noticias";
import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Noticia de Sin Bando";
export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const n = noticia((await params).slug);
  if (!n || n.estado !== "publicada") return tarjeta({ titulo: "Noticias", pie: "Sin Bando" });
  return tarjeta({ titulo: n.titulo, pie: fechaLarga(n.hecho ?? (n.publicada ?? n.creada).slice(0, 10)), sello: "Noticia" });
}
