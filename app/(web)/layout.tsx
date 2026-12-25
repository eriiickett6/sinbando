import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { JsonLd } from "@/components/JsonLd";
import { Cabecera } from "@/components/Cabecera";
import { Pie } from "@/components/Pie";
import { SITE } from "@/lib/site";
import { ADSENSE_CLIENT } from "@/lib/monetizacion";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.nombre}: ${SITE.lema}`, template: `%s | ${SITE.nombre}` },
  description: SITE.descripcion,
  // Cada página se declara a sí misma como la buena: evita duplicados por ?parámetros o por entrar desde otro dominio
  alternates: { canonical: "./", types: { "application/rss+xml": [{ url: "/rss.xml", title: "Noticias de Sin Bando" }] } },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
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
  const h = await headers();
  const nonce = h.get("x-nonce") ?? undefined;
  const conAnuncios = h.get("x-anuncios") === "1";
  const datosEstructurados = [
    { "@type": "WebSite", "@id": `${SITE.url}/#web`, name: SITE.nombre, url: SITE.url, description: SITE.descripcion, inLanguage: "es-ES", publisher: { "@id": `${SITE.url}/#organizacion` } },
    {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE.url}/#organizacion`,
      name: SITE.nombre,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: `${SITE.url}/icon`, width: 192, height: 192 },
      email: SITE.correo,
      publishingPrinciples: `${SITE.url}/metodologia`,
      correctionsPolicy: `${SITE.url}/rectificar`,
      ownershipFundingInfo: `${SITE.url}/financiacion`,
    },
  ];

  return (
    <html lang="es">
      <body>
        <a className="salto" href="#contenido">
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido">{children}</main>
        <Pie />
        {ADSENSE_CLIENT && conAnuncios && (
          <script async nonce={nonce} crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} />
        )}
        <JsonLd datos={datosEstructurados} />
      </body>
    </html>
  );
}
