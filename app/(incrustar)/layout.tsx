import type { Metadata } from "next";
import { headers } from "next/headers";
import { SITE } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = { metadataBase: new URL(SITE.url), robots: { index: false, follow: true } };

// Versiones para insertar en otras webs: sin cabecera, sin cuenta y sin anuncios.
export default async function LayoutIncrustar({ children }: { children: React.ReactNode }) {
  await headers();
  return (
    <html lang="es">
      <body className="incrustado">{children}</body>
    </html>
  );
}
