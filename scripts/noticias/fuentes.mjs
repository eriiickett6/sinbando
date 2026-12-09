// Fuentes de las noticias. Si alguna deja de funcionar, se cambia aquí la URL.
// "oficial": se publica sola. "prensa": queda pendiente de aprobación.
import { XMLParser } from "fast-xml-parser";
import { descargar, limpiar, log } from "../importar/comun.mjs";

export const OFICIALES = [
  { medio: "Tribunal Supremo", url: "https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Tribunal-Supremo/ch.Noticias-Judiciales.formato1/" },
  { medio: "Audiencia Nacional", url: "https://www.poderjudicial.es/cgpj/es/Poder-Judicial/Audiencia-Nacional/ch.Noticias-Judiciales.formato1/" },
  { medio: "Consejo General del Poder Judicial", url: "https://www.poderjudicial.es/cgpj/es/Poder-Judicial/ch.En-Portada.formato1/" },
  { medio: "BOE", url: "https://www.boe.es/rss/boe.php?s=1" },
];

// Medios de distintas líneas editoriales, para que ninguna noticia salga de un solo lado.
export const PRENSA = [
  { medio: "El País", url: "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/espana/portada" },
  { medio: "El Mundo", url: "https://e00-elmundo.uecdn.es/elmundo/rss/espana.xml" },
  { medio: "ABC", url: "https://www.abc.es/rss/feeds/abc_EspanaEspana.xml" },
  { medio: "elDiario.es", url: "https://www.eldiario.es/rss/politica/" },
  { medio: "La Vanguardia", url: "https://www.lavanguardia.com/rss/politica.xml" },
  { medio: "El Periódico", url: "https://www.elperiodico.com/es/rss/politica/rss.xml" },
  { medio: "El Español", url: "https://www.elespanol.com/rss/espana/" },
  { medio: "La Razón", url: "https://www.larazon.es/rss/espana.xml" },
  { medio: "Público", url: "https://www.publico.es/rss/politica" },
  { medio: "Europa Press", url: "https://www.europapress.es/rss/rss.aspx?ch=00066" },
];

const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", textNodeName: "#", cdataPropName: false });

const texto = (v) => {
  if (v == null) return "";
  if (typeof v === "object") return texto(v["#"] ?? v["@href"] ?? "");
  return limpiar(String(v).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&[a-z]+;/g, " "));
};

/** Lee un RSS o Atom y devuelve [{medio, titulo, resumen, url, fecha}] */
export async function leerFeed({ medio, url }) {
  try {
    const doc = xml.parse(await descargar(url, { intentos: 2 }));
    const items = doc?.rss?.channel?.item ?? doc?.feed?.entry ?? doc?.["rdf:RDF"]?.item ?? [];
    return (Array.isArray(items) ? items : [items])
      .map((i) => {
        const enlace = typeof i.link === "object" ? i.link["@href"] ?? i.link["#"] : i.link;
        const f = new Date(i.pubDate ?? i.updated ?? i.published ?? i["dc:date"] ?? Date.now());
        return {
          medio,
          titulo: texto(i.title).slice(0, 300),
          resumen: texto(i.description ?? i.summary ?? i["content:encoded"] ?? "").slice(0, 900),
          url: String(enlace ?? "").trim().replace(/^http:\/\//, "https://"),
          fecha: Number.isNaN(f.getTime()) ? new Date().toISOString() : f.toISOString(),
        };
      })
      .filter((i) => i.titulo && /^https:\/\//.test(i.url));
  } catch (err) {
    log(`Noticias: no se pudo leer ${medio}: ${err.message}`);
    return [];
  }
}

/** Texto principal de una página oficial (para no depender solo del resumen del RSS). */
export async function textoDePagina(url) {
  try {
    const html = await descargar(url, { intentos: 2 });
    return limpiar(
      html
        .replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&"),
    ).slice(0, 12000);
  } catch {
    return "";
  }
}
