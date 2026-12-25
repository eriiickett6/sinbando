import { noticiasPublicadas } from "@/lib/noticias";
import { SITE } from "@/lib/site";
import { respuestaXml, xml } from "@/lib/xml";

export const dynamic = "force-dynamic";

// Mapa de Google Noticias: solo lo publicado en los dos últimos días, como pide Google.
export function GET() {
  const corte = Date.now() - 48 * 3600 * 1000;
  const urls = noticiasPublicadas()
    .filter((n) => Date.parse(n.publicada ?? n.creada) > corte)
    .slice(0, 1000)
    .map((n) => `<url><loc>${xml(`${SITE.url}/noticias/${n.slug}`)}</loc><news:news><news:publication><news:name>${xml(SITE.nombre)}</news:name><news:language>es</news:language></news:publication><news:publication_date>${new Date(n.publicada ?? n.creada).toISOString()}</news:publication_date><news:title>${xml(n.titulo)}</news:title></news:news></url>`);
  return respuestaXml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls.join("")}</urlset>`);
}
