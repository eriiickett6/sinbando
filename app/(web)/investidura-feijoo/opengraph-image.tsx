import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Investidura de Feijóo: 12 y 13 de enero de 2027";
export default function Imagen() {
  return tarjeta({ titulo: "Investidura de Feijóo: fecha, hora y quién vota a favor", pie: "12 y 13 de enero de 2027. Necesita 176 votos", sello: "Congreso" });
}
