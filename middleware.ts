import { NextResponse, type NextRequest } from "next/server";

// Rutas que solo buscan los robots que rastrean fallos (WordPress, copias, paneles). Aquí no existe nada de eso.
const SONDEO = /(^|\/)\.(env|git|aws|ssh|svn|DS_Store|htaccess)|\.(php\d?|asp|aspx|jsp|cgi|bak|sql|old)$|^\/(wp-|wordpress|phpmyadmin|pma|cgi-bin|vendor\/|xmlrpc|actuator|solr|boaform)/i;

// Freno a los envíos masivos de formularios (cuenta, comentarios, foro, boletín, panel): 40 por minuto e IP.
// Va en memoria porque hay un solo proceso; nginx pone otro límite por delante.
const MAX_ENVIOS = 40;
const envios = new Map<string, { inicio: number; n: number }>();
function demasiados(ip: string) {
  const ahora = Date.now();
  const v = envios.get(ip);
  if (!v || ahora - v.inicio > 60_000) {
    if (envios.size > 5000) for (const [k, x] of envios) if (ahora - x.inicio > 60_000) envios.delete(k);
    envios.set(ip, { inicio: ahora, n: 1 });
    return false;
  }
  return ++v.n > MAX_ENVIOS;
}

// CSP estricta con nonce: solo se ejecutan los scripts que Next firma en cada petición.
// Sin 'unsafe-inline' ni 'unsafe-eval' en producción.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (SONDEO.test(pathname)) return new NextResponse(null, { status: 404 });
  if (request.method === "TRACE" || request.method === "CONNECT") return new NextResponse(null, { status: 405 });
  if (request.method === "POST") {
    const h = request.headers;
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "?";
    if (h.get("sec-fetch-site") === "cross-site") return new NextResponse("Envío desde otra web", { status: 403 });
    if (demasiados(ip)) return new NextResponse("Demasiados envíos. Espera un minuto.", { status: 429, headers: { "Retry-After": "60" } });
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const https = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  // /incrustar es lo único que otras webs pueden meter en un marco: no tiene sesión, formularios ni anuncios
  const incrustable = pathname.startsWith("/incrustar/");

  // Con anuncios (ADSENSE_CLIENT en el .env) hay que abrir la CSP a Google: sus anuncios usan estilos en línea,
  // imágenes y marcos de sus dominios. Sin anuncios, y siempre en el panel y la cuenta, la CSP es la estricta.
  const privada = /^\/(admin|cuenta|auth)(\/|$)/.test(pathname);
  const anuncios = !incrustable && !privada && /^ca-pub-\d{10,20}$/.test(process.env.ADSENSE_CLIENT ?? "");
  const google = "https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'",
    `style-src 'self'${isDev || anuncios ? " 'unsafe-inline'" : ` 'nonce-${nonce}'`}`,
    `img-src 'self' data:${anuncios ? ` ${google}` : ""}`,
    "font-src 'self'",
    `connect-src 'self'${anuncios ? ` ${google}` : ""}`,
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'none'",
    `frame-src ${incrustable ? "'none'" : `https://www.youtube-nocookie.com${anuncios ? ` ${google}` : ""}`}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${incrustable ? "*" : "'none'"}`,
    https ? "upgrade-insecure-requests" : "",
  ]
    .filter(Boolean)
    .join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-anuncios", anuncios ? "1" : "0");
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  if (privada) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
  }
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
