import { SITE } from "@/lib/site";
import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = `${SITE.nombre}: ${SITE.lema}`;
export default function Imagen() {
  return tarjeta({ titulo: SITE.lema, pie: "Casos, votaciones, programas y ayuntamientos, con documentos" });
}
