import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Cabecera } from "@/components/Cabecera";
import { Pie } from "@/components/Pie";
import { SITE } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.nombre}: ${SITE.lema}`, template: `%s | ${SITE.nombre}` },
  description: SITE.descripcion,
  openGraph: { siteName: SITE.nombre, locale: "es_ES", type: "website" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Leer el nonce hace que cada página se genere por petición y lleve su propia CSP.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.nombre,
    url: SITE.url,
    description: SITE.descripcion,
    inLanguage: "es-ES",
  };

  return (
    <html lang="es">
      <body>
        <a className="salto" href="#contenido">
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido">{children}</main>
        <Pie />
        <script
          type="application/ld+json"
          nonce={nonce}
          // JSON generado por nosotros, sin datos del usuario. Se escapa "<" para evitar cierres de etiqueta.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
