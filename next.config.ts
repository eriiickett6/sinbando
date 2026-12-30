import type { NextConfig } from "next";

// Cabeceras de seguridad comunes a todas las respuestas.
// La Content-Security-Policy va en middleware.ts porque lleva un nonce por petición.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Título y descripción siempre dentro de <head>, para todos. Sin esto Next los manda al final y un buscador puede leer antes el <title> de un gráfico.
  htmlLimitedBots: /.*/,
  experimental: {
    serverActions: {
      bodySizeLimit: "64kb",
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Nadie puede meter la web en un marco, salvo /incrustar, que está hecho para eso
      { source: "/((?!incrustar/).*)", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
      {
        // Copias de documentos oficiales: se descargan, no se abren dentro de nuestro dominio
        source: "/documentos/:archivo+",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
      {
        source: "/:carpeta(videos|documentales)/:archivo+",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
