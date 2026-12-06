import type { Metadata } from "next";
import { headers } from "next/headers";
import "../globals.css";
import "../pelicula.css";
import "../documental.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Diseño mínimo para grabar los vídeos: sin cabecera ni pie.
export default async function LayoutRodaje({ children }: { children: React.ReactNode }) {
  await headers();
  return (
    <html lang="es">
      <body className="rodaje">{children}</body>
    </html>
  );
}
