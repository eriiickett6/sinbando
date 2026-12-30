import "server-only";
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { leerDatos } from "@/lib/datos";

// Noticias redactadas con IA por scripts/noticias/generar.mjs (datos/vivos/noticias, fuera de git).
export type EstadoNoticia = "publicada" | "pendiente" | "descartada";
export interface Noticia {
  slug: string;
  titulo: string;
  entradilla: string;
  parrafos: string[];
  partidos: string[];
  tipo: "oficial" | "prensa";
  fuentes: { medio: string; titulo: string; url: string }[];
  importancia?: number;
  estado: EstadoNoticia;
  motivoRevision?: string;
  creada: string;
  publicada?: string;
  /** Día en que pasó, si la noticia se añadió después (archivo). `publicada` es siempre la fecha real en que salió en la web. */
  hecho?: string;
  /** Enlaces a páginas propias relacionadas */
  relacionado?: { texto: string; ruta: string }[];
  modelo?: string;
  /** true si una persona la aprobó desde /admin */
  revisada?: boolean;
}

const RELATIVO = "noticias/noticias.json";

// Las generadas en el servidor (vivos) se juntan con las de arranque (semilla); si coinciden, manda la del servidor.
function leerUna(ruta: string): Noticia[] {
  try {
    const mtime = statSync(ruta).mtimeMs;
    const c = cache.get(ruta);
    if (c && c.mtime === mtime) return c.datos;
    const datos = JSON.parse(readFileSync(ruta, "utf8")) as Noticia[];
    cache.set(ruta, { mtime, datos });
    return datos;
  } catch {
    return [];
  }
}
const cache = new Map<string, { mtime: number; datos: Noticia[] }>();

export function todasLasNoticias(): Noticia[] {
  const vivas = leerUna(path.join(process.cwd(), "datos", "vivos", RELATIVO));
  const semilla = leerUna(path.join(process.cwd(), "datos", "semilla", RELATIVO));
  const vistas = new Set(vivas.map((n) => n.slug));
  return [...vivas, ...semilla.filter((n) => !vistas.has(n.slug))];
}

export function noticiasPublicadas(): Noticia[] {
  return todasLasNoticias()
    .filter((n) => n.estado === "publicada")
    .sort((a, b) => diaNoticia(b).localeCompare(diaNoticia(a)) || (b.importancia ?? 0) - (a.importancia ?? 0) || (b.publicada ?? b.creada).localeCompare(a.publicada ?? a.creada));
}

/** Día del que trata la noticia: el del hecho si es de archivo; si no, el de publicación. */
export function diaNoticia(n: Noticia): string {
  return n.hecho ?? (n.publicada ?? n.creada).slice(0, 10);
}

/** Por fecha real de publicación y sin el archivo: para RSS y Google Noticias. */
export function noticiasRecientes(): Noticia[] {
  return noticiasPublicadas()
    .filter((n) => !n.hecho || Date.parse(n.publicada ?? n.creada) - Date.parse(n.hecho) < 3 * 86400000)
    .sort((a, b) => (b.publicada ?? b.creada).localeCompare(a.publicada ?? a.creada));
}

export function noticia(slug: string): Noticia | undefined {
  return todasLasNoticias().find((n) => n.slug === slug);
}

/** Cambia el estado de una noticia (lo usa el panel de administración). */
export function cambiarEstado(slug: string, estado: EstadoNoticia, cambios?: Partial<Pick<Noticia, "titulo" | "entradilla">>) {
  // En vivos solo se guardan las del servidor y las cambiadas aquí, para que las de arranque se sigan actualizando con git
  const original = noticia(slug);
  if (!original) return false;
  const lista = [...leerUna(path.join(process.cwd(), "datos", "vivos", RELATIVO))];
  let i = lista.findIndex((n) => n.slug === slug);
  if (i < 0) i = lista.push(original) - 1;
  lista[i] = {
    ...lista[i],
    ...cambios,
    estado,
    revisada: estado === "publicada" ? true : lista[i].revisada,
    publicada: estado === "publicada" ? lista[i].publicada ?? new Date().toISOString() : lista[i].publicada,
  };
  const destino = path.join(process.cwd(), "datos", "vivos", RELATIVO);
  mkdirSync(path.dirname(destino), { recursive: true });
  const temporal = `${destino}.${process.pid}.tmp`;
  writeFileSync(temporal, JSON.stringify(lista));
  renameSync(temporal, destino);
  return true;
}

export function gastoNoticias(): { mes: string; usd: number; llamadas: number } | undefined {
  return leerDatos<{ mes: string; usd: number; llamadas: number }>("noticias/gasto.json")?.datos;
}
