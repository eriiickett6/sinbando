import { NextResponse, type NextRequest } from "next/server";

// CSP estricta con nonce: solo se ejecutan los scripts que Next firma en cada petición.
// Sin 'unsafe-inline' ni 'unsafe-eval' en producción.
export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const https =
    request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";

  // Con anuncios (ADSENSE_CLIENT en el .env) hay que abrir la CSP a Google: sus anuncios usan estilos en línea,
  // imágenes y marcos de sus dominios. Sin anuncios, la CSP sigue siendo la estricta.
  const anuncios = /^ca-pub-\d{10,20}$/.test(process.env.ADSENSE_CLIENT ?? "");
  const google = "https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self'${isDev || anuncios ? " 'unsafe-inline'" : ` 'nonce-${nonce}'`}`,
    `img-src 'self' data:${anuncios ? ` ${google}` : ""}`,
    "font-src 'self'",
    `connect-src 'self'${anuncios ? ` ${google}` : ""}`,
    "media-src 'self'",
    `frame-src https://www.youtube-nocookie.com${anuncios ? ` ${google}` : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    https ? "upgrade-insecure-requests" : "",
  ]
    .filter(Boolean)
    .join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.well-known).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
