import type { MetadataRoute } from "next";
import { CASOS } from "@/lib/data/casos";
import { PARTIDOS } from "@/lib/data/partidos";
import { noticiasPublicadas } from "@/lib/noticias";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const fijas = ["", "/casos", "/dinero", "/videos", "/documentales", "/personas", "/partidos", "/comunidades", "/pactos", "/documentos", "/gobiernos", "/votaciones", "/test", "/noticias", "/negociacion", "/programas", "/normas", "/leyes", "/congreso", "/senado", "/parlamentos", "/municipios", "/como-funciona", "/metodologia", "/financiacion"].map((r) => ({
    url: `${SITE.url}${r}`,
  }));
  const casos = CASOS.map((c) => ({ url: `${SITE.url}/casos/${c.slug}`, lastModified: c.actualizado }));
  const partidos = PARTIDOS.map((p) => ({ url: `${SITE.url}/partidos/${p.slug}` }));
  const noticias = noticiasPublicadas().slice(0, 1000).map((n) => ({ url: `${SITE.url}/noticias/${n.slug}`, lastModified: n.publicada ?? n.creada }));
  return [...fijas, ...noticias, ...casos, ...partidos];
}
