import { TALLA, tarjeta } from "@/lib/tarjeta-social";

export const size = TALLA;
export const contentType = "image/png";
export const alt = "Cómo funciona una moción de censura";
export default function Imagen() {
  return tarjeta({ titulo: "Cómo funciona una moción de censura", pie: "35 firmas, cinco días y 176 síes", sello: "Guía" });
}
