// Diputados de los parlamentos autonómicos.
// No hay una fuente oficial común: cada parlamento publica a su manera. Usamos Wikidata (licencia CC0),
// que recoge los cargos con fecha de inicio, y nos quedamos con los mandatos que empiezan
// después de las últimas elecciones de cada comunidad. La web avisa de que puede faltar alguien.
import { descargar, guardar, limpiar, log } from "./comun.mjs";

const ENDPOINT = "https://query.wikidata.org/sparql";

// Fecha de las últimas elecciones de cada parlamento (inicio de la legislatura actual).
const ULTIMAS = {
  andalucia: "2026-05-17", aragon: "2026-02-08", asturias: "2023-05-28", baleares: "2023-05-28", canarias: "2023-05-28",
  cantabria: "2023-05-28", "castilla-la-mancha": "2023-05-28", "castilla-y-leon": "2026-03-15", cataluna: "2024-05-12",
  "comunidad-valenciana": "2023-05-28", extremadura: "2025-12-21", galicia: "2024-02-18", "la-rioja": "2023-05-28",
  madrid: "2023-05-28", murcia: "2023-05-28", navarra: "2023-05-28", "pais-vasco": "2024-04-21",
};

const norma = (t) => limpiar(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const COMUNIDAD = [
  [/andaluc/, "andalucia"], [/aragon/, "aragon"], [/asturias/, "asturias"], [/balear/, "baleares"], [/canarias/, "canarias"],
  [/cantabria/, "cantabria"], [/castilla-la mancha|castilla la mancha/, "castilla-la-mancha"], [/castilla y leon/, "castilla-y-leon"],
  [/catalu/, "cataluna"], [/valencia/, "comunidad-valenciana"], [/extremadura/, "extremadura"], [/galicia/, "galicia"],
  [/rioja/, "la-rioja"], [/madrid/, "madrid"], [/murcia/, "murcia"], [/navarra/, "navarra"], [/pais vasco|euskadi/, "pais-vasco"],
];
const slugDe = (etiqueta) => COMUNIDAD.find(([r]) => r.test(norma(etiqueta)))?.[1];

const CONSULTA = `
SELECT ?persona ?personaLabel ?ccaaLabel ?inicio ?partidoLabel ?grupoLabel WHERE {
  ?ccaa wdt:P31 wd:Q10742 .
  ?cargo wdt:P1001 ?ccaa ;
         wdt:P279* wd:Q4175034 .
  ?persona p:P39 ?st .
  ?st ps:P39 ?cargo ;
      pq:P580 ?inicio .
  FILTER NOT EXISTS { ?st pq:P582 ?fin }
  FILTER (?inicio >= "2023-05-01T00:00:00Z"^^xsd:dateTime)
  OPTIONAL { ?st pq:P4100 ?grupo }
  OPTIONAL { ?persona wdt:P102 ?partido }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,ca,gl,eu,en". }
}`;

export async function todo() {
  try {
    const url = `${ENDPOINT}?format=json&query=${encodeURIComponent(CONSULTA)}`;
    const json = JSON.parse(await descargar(url, {
      intentos: 4,
      // Wikidata exige un User-Agent que identifique el proyecto; los de navegador reciben 429.
      cabeceras: {
        "User-Agent": "SinBando/1.0 (https://github.com/eriiickett6/sinbando; web de transparencia política) node-fetch",
        Accept: "application/sparql-results+json",
      },
    }));
    const filas = json.results?.bindings ?? [];
    const parlamentos = {};
    const vistos = new Set();
    for (const f of filas) {
      const slug = slugDe(f.ccaaLabel?.value ?? "");
      if (!slug) continue;
      const inicio = (f.inicio?.value ?? "").slice(0, 10);
      // Solo la legislatura actual (con una semana de margen).
      const desde = new Date(ULTIMAS[slug]);
      desde.setDate(desde.getDate() - 7);
      if (!inicio || new Date(inicio) < desde) continue;
      const id = f.persona.value.split("/").pop();
      const clave = `${slug}|${id}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      (parlamentos[slug] ??= []).push({
        nombre: limpiar(f.personaLabel?.value),
        grupo: limpiar(f.grupoLabel?.value) || null,
        partido: limpiar(f.partidoLabel?.value) || null,
        inicio,
        wikidata: id,
      });
    }
    for (const lista of Object.values(parlamentos)) lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    const resumen = Object.entries(parlamentos).map(([s, l]) => `${s} ${l.length}`).join(", ");
    await guardar("autonomicos/diputados.json", { actualizado: new Date().toISOString(), fuente: "Wikidata", parlamentos });
    log(`Parlamentos autonómicos: ${filas.length} filas de Wikidata. ${resumen || "ninguno"}`);
  } catch (err) {
    log(`Parlamentos autonómicos: ERROR ${err.message}`);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await todo();
