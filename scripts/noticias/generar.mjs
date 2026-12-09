// Genera noticias con IA a partir de fuentes oficiales y de titulares de prensa.
// Se ejecuta con cron cada 2 horas: node scripts/noticias/generar.mjs
// - Fuentes oficiales (tribunales, BOE): se publican solas, salvo que la IA pida revisión.
// - Prensa: solo historias que cuentan al menos dos medios distintos; quedan pendientes de aprobación.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { guardar, leer, log } from "../importar/comun.mjs";
import { MODELO_REDACCION, MODELO_TRIAJE, gastoDelMes, limiteMensual, pedir } from "./claude.mjs";
import { OFICIALES, PRENSA, leerFeed, textoDePagina } from "./fuentes.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const NOTICIAS = "noticias/noticias.json";
const VISTOS = "noticias/vistos.json";
const MAX_OFICIALES = Number(process.env.NOTICIAS_MAX_OFICIALES ?? 3);
const MAX_PRENSA = Number(process.env.NOTICIAS_MAX_PRENSA ?? 3);
const HORAS = 36;

const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);

function slugDe(titulo, fecha) {
  const base = titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .split("-")
    .slice(0, 9)
    .join("-");
  return `${fecha.slice(0, 10)}-${base}`.slice(0, 90);
}

async function slugsPartidos() {
  const ts = await readFile(path.join(RAIZ, "lib", "data", "partidos.ts"), "utf8");
  return [...new Set([...ts.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]))];
}

const SISTEMA_REDACCION = `Eres el redactor de Sin Bando, una web española de transparencia política que no toma partido.
Escribes notas informativas breves a partir SOLO de los textos que te dan. Reglas que no se pueden saltar:
1. No añadas ningún dato, cifra, nombre, fecha ni cita que no aparezca en los textos. Si falta un dato, no lo pongas.
2. Atribuye todo: "según la nota del Tribunal Supremo", "según publican El País y ABC". Nunca presentes como hecho lo que es una acusación.
3. Presunción de inocencia: un investigado no es culpable; una condena recurrible no es firme. Usa "presuntamente" cuando corresponda.
4. Sin opinión, sin adjetivos valorativos, sin especular sobre consecuencias, sin titulares sensacionalistas.
5. Si los medios cuentan cosas distintas, dilo.
6. Español de España, frases cortas, palabras sencillas. Titular de 90 caracteres como máximo.
7. Marca revisar=true si la nota acusa a una persona con nombre de un delito sin una resolución judicial, si los textos son confusos o contradictorios, o si no estás seguro de algo.`;

const HERRAMIENTA_NOTICIA = {
  name: "noticia",
  description: "Devuelve la noticia redactada.",
  input_schema: {
    type: "object",
    properties: {
      titulo: { type: "string" },
      entradilla: { type: "string", description: "Una o dos frases con lo esencial." },
      parrafos: { type: "array", items: { type: "string" }, description: "De 2 a 5 párrafos cortos." },
      partidos: { type: "array", items: { type: "string" }, description: "Slugs de partidos mencionados, solo de la lista dada." },
      revisar: { type: "boolean" },
      motivo_revisar: { type: "string" },
    },
    required: ["titulo", "entradilla", "parrafos", "partidos", "revisar"],
  },
};

const HERRAMIENTA_TRIAJE = {
  name: "seleccion",
  description: "Devuelve los elementos seleccionados.",
  input_schema: {
    type: "object",
    properties: {
      elegidos: {
        type: "array",
        items: {
          type: "object",
          properties: {
            ids: { type: "array", items: { type: "integer" } },
            tema: { type: "string" },
            importancia: { type: "integer", minimum: 1, maximum: 5 },
          },
          required: ["ids", "tema", "importancia"],
        },
      },
    },
    required: ["elegidos"],
  },
};

async function redactar(textoFuentes, partidos) {
  return pedir({
    modelo: MODELO_REDACCION,
    sistema: SISTEMA_REDACCION,
    herramienta: HERRAMIENTA_NOTICIA,
    mensaje: `Partidos posibles (slugs): ${partidos.join(", ")}\n\nTextos de las fuentes:\n\n${textoFuentes}`,
  });
}

function valida(n) {
  return (
    n &&
    typeof n.titulo === "string" &&
    n.titulo.length >= 10 &&
    typeof n.entradilla === "string" &&
    Array.isArray(n.parrafos) &&
    n.parrafos.length >= 1 &&
    n.parrafos.every((p) => typeof p === "string" && p.length > 20)
  );
}

async function main() {
  const inicio = Date.now();
  if (!process.env.ANTHROPIC_API_KEY) {
    log("Noticias: falta ANTHROPIC_API_KEY en el .env. No se genera nada.");
    return;
  }
  const gasto = await gastoDelMes();
  log(`Noticias: gasto del mes ${gasto.usd} $ de ${limiteMensual()} $`);
  if (gasto.usd >= limiteMensual()) return;

  const noticias = (await leer(NOTICIAS)) ?? [];
  const vistos = (await leer(VISTOS)) ?? {};
  const limite = Date.now() - HORAS * 3600 * 1000;
  const reciente = (i) => new Date(i.fecha).getTime() >= limite;
  const partidos = await slugsPartidos();
  const nuevas = [];

  // 1. Fuentes oficiales
  const oficiales = (await Promise.all(OFICIALES.map(leerFeed))).flat().filter((i) => reciente(i) && !vistos[hash(i.url)]);
  log(`Noticias: ${oficiales.length} novedades oficiales sin ver`);
  if (oficiales.length) {
    const lista = oficiales.slice(0, 80);
    const { elegidos } = await pedir({
      modelo: MODELO_TRIAJE,
      sistema:
        "Seleccionas, de una lista de notas oficiales españolas, las que interesan a quien sigue la política: corrupción, cargos públicos, partidos, leyes importantes, decisiones del Gobierno o de tribunales sobre instituciones. Descarta sucesos sin relación política, nombramientos rutinarios y trámites menores. Cada elegido lleva un solo id.",
      herramienta: HERRAMIENTA_TRIAJE,
      mensaje: lista.map((i, n) => `${n}. [${i.medio}] ${i.titulo} — ${i.resumen.slice(0, 250)}`).join("\n"),
      maxTokens: 1500,
    });
    for (const i of lista) vistos[hash(i.url)] = new Date().toISOString().slice(0, 10);
    const top = elegidos.sort((a, b) => b.importancia - a.importancia).slice(0, MAX_OFICIALES);
    for (const e of top) {
      const item = lista[e.ids?.[0]];
      if (!item) continue;
      try {
        const cuerpo = (await textoDePagina(item.url)) || item.resumen;
        const n = await redactar(`Fuente oficial: ${item.medio}\nTítulo: ${item.titulo}\nEnlace: ${item.url}\nTexto:\n${cuerpo}`, partidos);
        if (!valida(n)) continue;
        nuevas.push({ ...n, tipo: "oficial", fuentes: [{ medio: item.medio, titulo: item.titulo, url: item.url }], importancia: e.importancia });
      } catch (err) {
        log(`Noticias: error redactando "${item.titulo}": ${err.message}`);
      }
    }
  }

  // 2. Prensa: solo temas que cuentan dos o más medios distintos
  const prensa = (await Promise.all(PRENSA.map(leerFeed))).flat().filter((i) => reciente(i) && !vistos[hash(i.url)]);
  log(`Noticias: ${prensa.length} titulares de prensa sin ver`);
  if (prensa.length) {
    const lista = prensa.slice(0, 250);
    const { elegidos } = await pedir({
      modelo: MODELO_TRIAJE,
      sistema:
        "Agrupas titulares de prensa española que cuentan la MISMA noticia de política nacional o autonómica. Devuelve solo grupos con titulares de al menos dos medios distintos. Ignora opinión, deportes, sucesos sin relación política y crónica social. Importancia 5 = noticia política del día.",
      herramienta: HERRAMIENTA_TRIAJE,
      mensaje: lista.map((i, n) => `${n}. [${i.medio}] ${i.titulo}`).join("\n"),
      maxTokens: 3000,
    });
    const grupos = elegidos
      .map((g) => ({ ...g, items: (g.ids ?? []).map((id) => lista[id]).filter(Boolean) }))
      .filter((g) => new Set(g.items.map((i) => i.medio)).size >= 2)
      .sort((a, b) => b.importancia - a.importancia || b.items.length - a.items.length)
      .slice(0, MAX_PRENSA);
    for (const g of grupos) {
      for (const i of g.items) vistos[hash(i.url)] = new Date().toISOString().slice(0, 10);
      try {
        const textos = g.items.map((i) => `Medio: ${i.medio}\nTitular: ${i.titulo}\nEntradilla: ${i.resumen}\nEnlace: ${i.url}`).join("\n\n");
        const n = await redactar(textos, partidos);
        if (!valida(n)) continue;
        const unicos = [...new Map(g.items.map((i) => [i.medio, i])).values()];
        nuevas.push({ ...n, tipo: "prensa", fuentes: unicos.map((i) => ({ medio: i.medio, titulo: i.titulo, url: i.url })), importancia: g.importancia });
      } catch (err) {
        log(`Noticias: error redactando el tema "${g.tema}": ${err.message}`);
      }
    }
  }

  // 3. Guardar
  const ahora = new Date().toISOString();
  const existentes = new Set(noticias.map((n) => n.slug));
  for (const n of nuevas) {
    const base = slugDe(n.titulo, ahora);
    let slug = base;
    for (let k = 2; existentes.has(slug); k++) slug = `${base}-${k}`;
    existentes.add(slug);
    const automatica = n.tipo === "oficial" && !n.revisar;
    noticias.unshift({
      slug,
      titulo: n.titulo.slice(0, 140),
      entradilla: n.entradilla,
      parrafos: n.parrafos,
      partidos: (n.partidos ?? []).filter((p) => partidos.includes(p)),
      tipo: n.tipo,
      fuentes: n.fuentes,
      importancia: n.importancia,
      estado: automatica ? "publicada" : "pendiente",
      motivoRevision: n.revisar ? n.motivo_revisar ?? "La IA pidió revisarla" : undefined,
      creada: ahora,
      publicada: automatica ? ahora : undefined,
      modelo: MODELO_REDACCION,
    });
  }

  // Se guardan como mucho 1.500 noticias y los "vistos" de las dos últimas semanas.
  await guardar(NOTICIAS, noticias.slice(0, 1500));
  const corte = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
  await guardar(VISTOS, Object.fromEntries(Object.entries(vistos).filter(([, f]) => f >= corte)));

  const g = await gastoDelMes();
  log(
    `Noticias: ${nuevas.length} nuevas (${nuevas.filter((n) => n.tipo === "oficial" && !n.revisar).length} publicadas solas, el resto pendientes). Gasto del mes: ${g.usd} $. ${Math.round((Date.now() - inicio) / 1000)} s`,
  );
}

main().catch((err) => {
  log(`Noticias: ERROR ${err.message}`);
  process.exitCode = 1;
});
