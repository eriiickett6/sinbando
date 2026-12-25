import { noticiasPublicadas } from "@/lib/noticias";
import { SITE } from "@/lib/site";
import { respuestaXml, xml } from "@/lib/xml";

export const dynamic = "force-dynamic";

export function GET() {
  const items = noticiasPublicadas().slice(0, 50).map((n) => {
    const url = `${SITE.url}/noticias/${n.slug}`;
    return `<item><title>${xml(n.titulo)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(n.entradilla)}</description><pubDate>${new Date(n.publicada ?? n.creada).toUTCString()}</pubDate></item>`;
  });
  return respuestaXml(
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(SITE.nombre)}: noticias</title><link>${xml(SITE.url)}</link><description>${xml(SITE.descripcion)}</description><language>es-ES</language><atom:link href="${xml(SITE.url)}/rss.xml" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`,
  );
}
