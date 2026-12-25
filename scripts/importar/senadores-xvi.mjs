// Convierte senadores-xvi.txt en datos/semilla/senado/senadores-xvi.json. Uso: node scripts/importar/senadores-xvi.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CARPETA = path.join(AQUI, "../../datos/semilla/senado");
const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
// candidatura del fichero → [partido que se muestra, nombre de la candidatura]
const LISTA = {
  SDP: ["PSOE y aliados", "Senado de Progreso"], PSC: ["PSOE", "PSC"], IU: ["IU", "Senado de Progreso"], "EHB-ERC": ["ERC y EH Bildu", "EH Bildu-ERC"], "ERC-EHB": ["ERC y EH Bildu", "ERC-EH Bildu"],
  ASG: ["ASG", "Agrupación Socialista Gomera"], AHI: ["AHI", "Agrupación Herreña Independiente"],
  "Acord de Progrés": ["PSOE y aliados", "Acord de Progrés per Mallorca"], "Formentera al Senat": ["PSOE y aliados", "Formentera al Senat"],
};
const COMUNIDAD = {
  "Parlamento de Andalucía": "Andalucía", "Cortes de Aragón": "Aragón", "Junta General del Principado de Asturias": "Asturias", "Parlamento de Canarias": "Canarias", "Parlamento de Cantabria": "Cantabria",
  "Cortes de Castilla-La Mancha": "Castilla-La Mancha", "Cortes de Castilla y León": "Castilla y León", "Parlament de Catalunya": "Cataluña", "Corts Valencianes": "Comunitat Valenciana", "Asamblea de Extremadura": "Extremadura",
  "Parlamento de Galicia": "Galicia", "Parlament de les Illes Balears": "Illes Balears", "Parlamento de La Rioja": "La Rioja", "Asamblea de Madrid": "Comunidad de Madrid", "Asamblea Regional de Murcia": "Región de Murcia",
  "Parlamento de Navarra": "Comunidad Foral de Navarra", "Parlamento Vasco": "País Vasco",
};
const lista = [];
for (const l of readFileSync(path.join(AQUI, "senadores-xvi.txt"), "utf8").split("\n")) {
  if (!l.trim() || l.startsWith("#")) continue;
  const designado = l.startsWith("*");
  const [lugar, nombres] = l.replace(/^\*\s*/, "").split(" | ").map((s) => s.trim());
  for (const n of nombres.split(";")) {
    const [quien, siglas] = n.split("=").map((s) => s.trim());
    const m = /^(.*?)\s*(?:\((.+)\))?$/.exec(quien);
    const [partido, candidatura] = LISTA[siglas] ?? [siglas, siglas];
    if (designado && !COMUNIDAD[lugar]) throw new Error(lugar);
    lista.push({
      slug: slug(m[2] ?? m[1]), nombre: m[1], conocido: m[2], provincia: designado ? COMUNIDAD[lugar] : lugar, partido,
      ...(designado ? { designadoPor: lugar } : { candidatura: siglas === "Vox" ? "PP (como independiente de Vox)" : candidatura }),
    });
  }
}
const electos = lista.filter((s) => !s.designadoPor);
if (electos.length !== 209) throw new Error(`Hay ${electos.length} electos`);
if (new Set(lista.map((s) => s.slug)).size !== lista.length) throw new Error("Hay direcciones repetidas");
mkdirSync(CARPETA, { recursive: true });
writeFileSync(path.join(CARPETA, "senadores-xvi.json"), JSON.stringify({ revisado: "2026-12-25", total: 267, senadores: lista }, null, 1) + "\n");
console.log(lista.length, "senadores:", electos.length, "elegidos y", lista.length - electos.length, "designados");
