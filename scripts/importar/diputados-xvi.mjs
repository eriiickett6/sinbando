// Convierte diputados-xvi.txt en datos/semilla/congreso/diputados-xvi.json y añade a quien repite
// cuántas votaciones tuvo en la XV Legislatura. Uso: node scripts/importar/diputados-xvi.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SEMILLA = path.join(AQUI, "../../datos/semilla/congreso");
const ESPERADO = { PP: 132, PSOE: 117, Vox: 52, ERC: 11, "Frente Amplio": 10, "EH Bildu": 7, Junts: 5, "Adelante Andalucía": 4, Compromís: 3, PNV: 3, BNG: 2, CC: 2, "UPN-PP": 2 };
const norma = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").trim();
const clave = (t) => norma(t).split(/\s+/).filter((x) => !["i", "de", "del", "la", "las", "los", "y"].includes(x)).sort().join(" ");
const slug = (t) => norma(t).replace(/\s+/g, "-");
const partir = (t) => { const m = /^(.*?)\s*(?:\((.+)\))?$/.exec(t.trim()); return { nombre: m[1].trim(), conocido: m[2] }; };

// Mismo diputado con el nombre escrito de otra forma en los datos del Congreso (revisado a mano)
const EN_LA_XV = {
  "Miguel Ángel Tellado Filgueira": "Tellado Filgueira, Miguel", "María Carmen Navarro Lacoba": "Navarro Lacoba, Carmen", "Ignacio de Loyola Martín Blanco": "Martín Blanco, Nacho",
  "Ángel Mariano Ibáñez Hernando": "Ibáñez Hernando, Ángel", "Cristina Elena Teniente Sánchez": "Teniente Sánchez, Cristina", "Alberto Teófilo Asarta Cuevas": "Asarta Cuevas, Alberto",
  "María del Carmen Fúnez de Gregorio": "Fúnez de Gregorio, Carmen", "Maria Blanca Cercas Mena": "Cercas Mena, Blanca", "Francesca Lluch Armengol Socias": "Armengol Socias, Francina",
  "María Concepción Gamarra Ruiz-Clavijo": "Gamarra Ruiz-Clavijo, Concepción", "María Cristina Abades Martínez": "Abades Martínez, Cristina", "Jaime de Olano Vela": "Olano Vela, Jaime Eduardo de",
  "María Margarita Robles Fernández": "Robles Fernández, Margarita", "Rosa María Quintana Carballo": "Quintana Carballo, Rosa", "María Margarita Peregrina Adrio Taracido": "Adrio Taracido, María", "Sergio Matos Castro": "Matos Castro, Sergio Carlos",
};

const votos = new Map();
for (const f of readdirSync(path.join(SEMILLA, "dias/XV"))) {
  const dia = JSON.parse(readFileSync(path.join(SEMILLA, "dias/XV", f), "utf8"));
  for (const v of dia.votaciones) [...v.votos].forEach((c, i) => {
    if (c === ".") return;
    const k = clave(dia.diputados[i].n);
    const r = votos.get(k) ?? { S: 0, N: 0, A: 0, X: 0, desde: f.slice(0, 10), hasta: f.slice(0, 10), nombre: dia.diputados[i].n };
    if (r[c] !== undefined) r[c]++;
    r.hasta = f.slice(0, 10);
    votos.set(k, r);
  });
}

const lista = [];
for (const linea of readFileSync(path.join(AQUI, "diputados-xvi.txt"), "utf8").split("\n")) {
  if (!linea.trim() || linea.startsWith("#")) continue;
  const [provincia, partido, candidatura, nombres] = linea.split(" | ").map((s) => s.trim());
  nombres.split(";").forEach((n, i) => {
    const [electo, entra] = n.split(">").map((s) => s.trim());
    const [titular, num] = (entra ?? electo).split("#").map((s) => s.trim());
    const p = partir(titular);
    lista.push({ ...p, provincia, partido, candidatura, puesto: num ? Number(num) : i + 1, sustituyeA: entra ? partir(electo).nombre : undefined });
  });
}
const cuenta = {};
for (const d of lista) cuenta[d.partido] = (cuenta[d.partido] ?? 0) + 1;
for (const [p, n] of Object.entries(ESPERADO)) if (cuenta[p] !== n) throw new Error(`${p}: ${cuenta[p]} en vez de ${n}`);
if (lista.length !== 350) throw new Error(`Hay ${lista.length} diputados`);

const slugs = new Set();
for (const d of lista) {
  d.slug = slug(d.conocido ?? d.nombre);
  if (slugs.has(d.slug)) throw new Error(`Repetido: ${d.slug}`);
  slugs.add(d.slug);
  const enXV = clave(EN_LA_XV[d.nombre] ?? d.nombre);
  const v = votos.get(enXV);
  if (v) { d.xv = { si: v.S, no: v.N, abst: v.A, novota: v.X, desde: v.desde, hasta: v.hasta }; votos.delete(enXV); }
}
writeFileSync(path.join(SEMILLA, "diputados-xvi.json"), JSON.stringify({ revisado: "2026-12-25", diputados: lista }, null, 1) + "\n");
console.log(lista.length, "diputados;", lista.filter((d) => d.xv).length, "ya votaron en la XV");
if (process.argv.includes("--dudas")) {
  // Parecidos que no cuadran del todo: se revisan a mano
  for (const d of lista.filter((x) => !x.xv)) {
    const a = new Set(clave(d.nombre).split(" "));
    for (const v of votos.values()) { const b = clave(v.nombre).split(" "); if (b.filter((x) => a.has(x)).length >= 2) console.log(d.nombre, "~", v.nombre); }
  }
}
