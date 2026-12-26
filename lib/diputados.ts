import "server-only";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { COLOR_PARTIDO } from "@/lib/colores-partido";
import { diputadosCongreso, leerDatos } from "@/lib/datos";
import { familiaDe } from "@/lib/familias";
import { mesGobierno, ministroDiputado } from "@/lib/data/gobierno-central";
import { gastosDe, sueldoMensual, sueldoMinistro, type ClaveCargo } from "@/lib/sueldos";

export interface Diputado {
  slug: string;
  nombre: string;
  conocido?: string;
  provincia: string;
  partido: string;
  candidatura: string;
  puesto?: number;
  sustituyeA?: string;
  grupo?: string;
  alta?: string | null;
  xv?: { si: number; no: number; abst: number; novota: number; desde: string; hasta: string };
}

// Siglas de la candidatura → clave de color y ficha de partido
export const PARTIDOS_XVI: Record<string, { clave: string; nombre: string }> = {
  PP: { clave: "pp", nombre: "Partido Popular" },
  PSOE: { clave: "psoe", nombre: "Partido Socialista Obrero Español" },
  Vox: { clave: "vox", nombre: "Vox" },
  ERC: { clave: "erc", nombre: "Esquerra Republicana de Catalunya" },
  "Frente Amplio": { clave: "frente-amplio", nombre: "Frente Amplio" },
  "EH Bildu": { clave: "bildu", nombre: "EH Bildu" },
  Junts: { clave: "junts", nombre: "Junts per Catalunya" },
  "Adelante Andalucía": { clave: "adelante", nombre: "Adelante Andalucía" },
  Compromís: { clave: "compromis", nombre: "Compromís" },
  PNV: { clave: "pnv", nombre: "Partido Nacionalista Vasco" },
  BNG: { clave: "bng", nombre: "Bloque Nacionalista Galego" },
  CC: { clave: "cc", nombre: "Coalición Canaria" },
  "UPN-PP": { clave: "upn", nombre: "Unión del Pueblo Navarro y Partido Popular" },
  // Solo en el Senado o en el Gobierno
  "PSOE y aliados": { clave: "psoe", nombre: "Coalición del PSOE con IU, Sumar y otros aliados" },
  "ERC y EH Bildu": { clave: "erc", nombre: "Coalición de ERC y EH Bildu" },
  IU: { clave: "sumar", nombre: "Izquierda Unida" },
  Sumar: { clave: "sumar", nombre: "Movimiento Sumar" },
  Comuns: { clave: "sumar", nombre: "Comuns" },
  "Más Madrid": { clave: "sumar", nombre: "Más Madrid" },
};
export const clavePartido = (p: string) => PARTIDOS_XVI[p]?.clave ?? "otros";
export const colorPartido = (p: string) => COLOR_PARTIDO[clavePartido(p)]?.color ?? "#8a93a3";

const MESA = { titulo: "Así queda la nueva Mesa del Congreso (Infobae, con agencias, 23 de diciembre de 2026)", url: "https://www.infobae.com/espana/agencias/2026/12/23/asi-queda-la-nueva-mesa-del-congreso-que-presidira-cayetana-alvarez-de-toledo/" };
const GUIA = { titulo: "Guía del inicio de la legislatura (El Independiente, 22 de diciembre de 2026)", url: "https://www.elindependiente.com/espana/2026/12/22/guia-inicio-legislatura-mesa-congreso-cayetana-alvarez-toledo-investidura-presidente-feijoo/" };
export interface Cargo { titulo: string; clave: ClaveCargo; previsto?: boolean; fuente: { titulo: string; url: string } }
// Los cargos de comisión se añadirán cuando se constituyan. "previsto": el grupo todavía no está constituido.
export const CARGOS: Record<string, Cargo> = {
  "cayetana-alvarez-de-toledo": { titulo: "Presidenta del Congreso", clave: "presidencia", fuente: MESA },
  "pepa-millan": { titulo: "Vicepresidenta primera del Congreso", clave: "vicepresidencia", fuente: MESA },
  "francina-armengol": { titulo: "Vicepresidenta segunda del Congreso", clave: "vicepresidencia", fuente: MESA },
  "rafael-simancas-simancas": { titulo: "Vicepresidente tercero del Congreso", clave: "vicepresidencia", fuente: MESA },
  "jaime-de-olano": { titulo: "Vicepresidente cuarto del Congreso", clave: "vicepresidencia", fuente: MESA },
  "carmen-navarro": { titulo: "Secretaria primera de la Mesa", clave: "secretaria", fuente: { titulo: "Constitución de las Cortes (Telecinco, 23 de diciembre de 2026)", url: "https://www.telecinco.es/noticias/espana/20261223/ultima-hora-constitucion-congreso-senado-xvi-legislatura_18_021038121.html" } },
  "jose-zaragoza-alonso": { titulo: "Secretario segundo de la Mesa", clave: "secretaria", fuente: MESA },
  "ines-granollers": { titulo: "Secretaria tercera de la Mesa", clave: "secretaria", fuente: MESA },
  "juan-jose-aizcorbe-torra": { titulo: "Secretario cuarto de la Mesa", clave: "secretaria", fuente: MESA },
  "ester-munoz": { titulo: "Portavoz del PP", clave: "portavoz", previsto: true, fuente: { titulo: "Feijóo mantiene a Ester Muñoz como portavoz (Deia, 23 de diciembre de 2026)", url: "https://www.deia.eus/politica/2026/12/23/feijoo-mantiene-ester-munoz-portavoz-11888211.html" } },
  "patxi-lopez-alvarez": { titulo: "Portavoz del PSOE", clave: "portavoz", previsto: true, fuente: { titulo: "Patxi López continúa como portavoz (Crónica Vasca, 21 de diciembre de 2026)", url: "https://cronicavasca.elespanol.com/politica/20261221/patxi-lopez-continua-portavoz-psoe-congreso-diputados/1003742822547_0.html" } },
  "rebeca-torro-soler": { titulo: "Portavoz adjunta del PSOE", clave: "adjunto", previsto: true, fuente: { titulo: "El equipo del PSOE en las Cortes (Demócrata, 22 de diciembre de 2026)", url: "https://www.democrata.es/politica/equipo-psoe-cortes-congreso-senado-quien-es-quien/" } },
  "carlos-hernandez-quero": { titulo: "Portavoz de Vox", clave: "portavoz", previsto: true, fuente: { titulo: "Constitución de las Cortes, en directo (El Debate, 23 de diciembre de 2026)", url: "https://www.eldebate.com/espana/20261223/constitucion-congreso-senado-da-inicio-xvi-legislatura-directo_494665.html" } },
  "gabriel-rufian-romero": { titulo: "Portavoz de ERC", clave: "portavoz", previsto: true, fuente: GUIA },
  "ada-colau-ballano": { titulo: "Portavoz de Frente Amplio", clave: "portavoz", previsto: true, fuente: GUIA },
  "oskar-matute-garcia-de-jalon": { titulo: "Portavoz de EH Bildu", clave: "portavoz", previsto: true, fuente: GUIA },
  "miriam-nogueras": { titulo: "Portavoz de Junts", clave: "portavoz", previsto: true, fuente: GUIA },
  "maribel-vaquero-montero": { titulo: "Portavoz de PNV y Coalición Canaria", clave: "portavoz", previsto: true, fuente: { titulo: "Plazo para registrar grupos en el Congreso (Infobae, con agencias, 23 de diciembre de 2026)", url: "https://www.infobae.com/espana/agencias/2026/12/23/comienza-el-plazo-de-cinco-dias-para-registrar-grupos-en-el-congreso/" } },
};

export const FUENTE_ELECTOS = { titulo: "Electos del 29N según las candidaturas del BOE (pactómetro.es)", url: "https://pactometro.es/29n/" };
export const FUENTE_RENUNCIA: Record<string, { titulo: string; url: string }> = {
  "vicente-montavez-aguillaume": { titulo: "Quién ocupa el escaño de Sánchez (El Constitucional)", url: "https://www.elconstitucional.es/es/ecm/encuentra/que-pasa-si-diputado-renuncia-su-escano-quien-sustituye-cuanto-tarda-como-en-caso-sanchez_11473_102.html" },
  "elena-arafat": { titulo: "Elena Arafat sustituirá a Marlaska (Infobae, con EFE)", url: "https://www.infobae.com/espana/agencias/2026/12/07/la-abogada-elena-arafat-sera-la-diputada-que-sustituya-a-marlaska-en-el-congreso/" },
  "andres-garcia-berrio": { titulo: "García Berrio sustituirá a Urtasun (Demócrata)", url: "https://www.democrata.es/politica/andres-garcia-berrio-diputado-sustituto-ernest-urtasun/" },
  "juan-jose-coca-lopez": { titulo: "Coca ocupará el puesto de Rouco (Demócrata)", url: "https://www.democrata.es/aragon/carmen-rouco-renuncia-al-escano-de-vox-en-el-congreso-y-juan-jose-coca-ocupara-su-puesto/" },
  "igor-salazar-ochoa": { titulo: "Los 4 diputados por Álava (Gasteiz Hoy, 23 de diciembre de 2026)", url: "https://www.gasteizhoy.com/estos-son-los-4-diputados-que-entran-hoy-al-congreso-por-alava/" },
};

export const normaliza = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const VACIAS = new Set(["i", "de", "del", "la", "las", "los", "y"]);
export const palabras = (t: string) => new Set(normaliza(t).split(" ").filter((x) => !VACIAS.has(x)));
export const contenida = (a: Set<string>, b: Set<string>) => [...a].every((x) => b.has(x));
const PROVINCIA: Record<string, string> = {
  "a coruna": "A Coruña", "coruna a": "A Coruña", "alicante alacant": "Alicante", "araba alava": "Álava", "castellon castello": "Castellón", "valencia valencia": "Valencia",
  "balears illes": "Illes Balears", "rioja la": "La Rioja", "palmas las": "Las Palmas", "s c tenerife": "Santa Cruz de Tenerife",
};

let cache: { clave: string; lista: Diputado[]; revisado: string; oficial: boolean } | undefined;

/**
 * Los 350 diputados. La lista de partida es la revisada a mano; en cuanto la importación nocturna
 * trae la composición oficial de la XVI, manda esa: entran y salen los relevos sin tocar nada.
 */
export function diputados() {
  const base = leerDatos<{ revisado: string; diputados: Diputado[] }>("congreso/diputados-xvi.json")!.datos;
  const vivo = diputadosCongreso();
  const esXVI = !!vivo && vivo.diputados.length >= 300 && vivo.diputados.filter((d) => (d.alta ?? "") >= "2026-11-30").length >= 300;
  const clave = esXVI ? vivo.actualizado : base.revisado;
  if (cache?.clave === clave) return cache;
  let lista = base.diputados;
  if (esXVI) {
    const libres = new Set(base.diputados);
    lista = vivo.diputados.map((o) => {
      const provincia = PROVINCIA[normaliza(o.circunscripcion)] ?? base.diputados.find((d) => normaliza(d.provincia) === normaliza(o.circunscripcion))?.provincia ?? o.circunscripcion;
      const po = palabras(o.nombre);
      const mio = [...libres].find((d) => {
        if (d.provincia !== provincia) return false;
        const largo = palabras(d.nombre);
        return contenida(po, largo) || contenida(largo, po) || (d.conocido ? contenida(palabras(d.conocido), po) : false);
      });
      if (mio) {
        libres.delete(mio);
        return { ...mio, grupo: o.grupo || undefined, alta: o.alta };
      }
      const [ap, nom] = o.nombre.split(",").map((s) => s.trim());
      const nombre = nom ? `${nom} ${ap}` : o.nombre;
      const familia = familiaDe(o.formacion).id;
      const partido = base.diputados.find((d) => d.provincia === provincia && familiaDe(d.candidatura).id === familia)?.partido ?? o.formacion;
      return { slug: normaliza(nombre).replace(/ /g, "-"), nombre, provincia, partido, candidatura: o.formacion, grupo: o.grupo || undefined, alta: o.alta };
    });
  }
  cache = { clave, lista, revisado: esXVI ? vivo.actualizado.slice(0, 10) : base.revisado, oficial: esXVI };
  return cache;
}

type ConNombre = { nombre: string; conocido?: string };
export const nombreCorto = (d: ConNombre) => d.conocido ?? d.nombre;
export const diputado = (slug: string) => diputados().lista.find((d) => d.slug === slug);
export function sueldoDe(d: Diputado) {
  const g = ministroDiputado(d.slug);
  return g ? sueldoMinistro(mesGobierno(g.rango), gastosDe(d.provincia)) : sueldoMensual(d.provincia, CARGOS[d.slug]?.clave);
}
// Mientras la Mesa no apruebe los grupos (plazo hasta el 4 de enero) se enseña el previsto
export const FUENTE_GRUPOS = { titulo: "Diez grupos parlamentarios y un Mixto con dos formaciones (Demócrata, 23 de diciembre de 2026)", url: "https://www.democrata.es/politica/congreso-y-senado/resuelto-el-puzle-del-congreso-diez-grupos-parlamentarios-y-un-mixto-reducido-a-dos-formaciones/" };
const GRUPO_PREVISTO: Record<string, string> = { PP: "Popular", PSOE: "Socialista", Vox: "Vox", ERC: "Republicano (ERC)", "Frente Amplio": "Frente Amplio", "EH Bildu": "EH Bildu", Junts: "Junts", PNV: "PNV y Coalición Canaria", CC: "PNV y Coalición Canaria", "Adelante Andalucía": "Adelante Andalucía-BNG", BNG: "Adelante Andalucía-BNG", Compromís: "Mixto" };
export const grupoPrevisto = (d: Diputado) => (d.slug === "leticia-san-martin-rodriguez" ? "Mixto" : d.partido === "UPN-PP" ? undefined : GRUPO_PREVISTO[d.partido]);
export const cargoVisible = (d: Diputado) => { const g = ministroDiputado(d.slug); return g ? `${g.cargo}, en funciones` : CARGOS[d.slug]?.titulo; };
export const iniciales = (d: ConNombre) => {
  const p = nombreCorto(d).split(/\s+/).filter((x) => /^\p{Lu}/u.test(x));
  return ((p[0]?.[0] ?? "") + (p.length > 3 ? p[p.length - 2][0] : (p[1]?.[0] ?? ""))).toUpperCase();
};

// Fotos y logos: los pone el dueño de la web en datos/vivos, con permiso o licencia. Sin crédito, la foto no sale.
const CARPETA = path.join(process.cwd(), "datos/vivos/imagenes");
const EXT = ["webp", "jpg", "png"];
export function rutaImagen(tipo: string, slug: string) {
  if (!["fotos", "logos"].includes(tipo) || !/^[a-z0-9-]{1,120}$/.test(slug)) return undefined;
  return EXT.map((e) => path.join(CARPETA, tipo, `${slug}.${e}`)).find((r) => existsSync(r));
}
export interface Credito { autor: string; licencia: string; url?: string }
export const creditos = () => leerDatos<Record<string, Credito | string>>("imagenes/creditos.json")?.datos ?? {};
// La fecha del archivo va en la dirección para que al cambiar una foto no se vea la antigua
const conVersion = (tipo: string, slug: string) => { const r = rutaImagen(tipo, slug); return r && `/imagen/${tipo}/${slug}?v=${Math.floor(statSync(r).mtimeMs / 1000)}`; };
export function fotoDe(slug: string) {
  const c = creditos()[slug];
  const src = c && conVersion("fotos", slug);
  if (!c || !src) return undefined;
  return { src, credito: typeof c === "string" ? { autor: c, licencia: "" } : c };
}
// Una coalición o un aliado comparte color con otro partido, pero no debe llevar su logo
export function logoDe(partido: string) {
  const clave = clavePartido(partido);
  const titular = Object.entries(PARTIDOS_XVI).find(([, p]) => p.clave === clave)?.[0];
  return titular === partido ? conVersion("logos", clave) : undefined;
}
