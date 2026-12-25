import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Pactómetro del Congreso en 3D";
export default function Imagen() {
  return tarjeta({ titulo: "¿Qué mayoría harías tú?", pie: "350 diputados, 176 síes. Elige qué vota cada partido", sello: "Pactómetro" });
}
