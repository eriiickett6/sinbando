import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Cómo se elige al presidente del Gobierno";
export default function Imagen() {
  return tarjeta({ titulo: "Tú no votas al presidente. Votas a quien lo elige", pie: "La investidura en seis pasos y en 3D", sello: "Guía" });
}
