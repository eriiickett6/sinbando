import { CASOS } from "./data/casos";
import { PARTIDOS } from "./data/partidos";
import { ESTADOS } from "./estado";
import type { Caso, Estado, Partido } from "./types";

// Capa de acceso a datos. Hoy lee de lib/data; al migrar a Supabase solo cambia este archivo.

function ordenarPorEstado(a: Caso, b: Caso) {
  return ESTADOS[a.estado].orden - ESTADOS[b.estado].orden || a.titulo.localeCompare(b.titulo, "es");
}

export function todosLosCasos(filtro?: { estado?: Estado; partido?: string }): Caso[] {
  return CASOS.filter(
    (c) => (!filtro?.estado || c.estado === filtro.estado) && (!filtro?.partido || c.partidos.includes(filtro.partido)),
  ).sort(ordenarPorEstado);
}

export function casoPorSlug(slug: string): Caso | undefined {
  return CASOS.find((c) => c.slug === slug);
}

export function partidoPorSlug(slug: string): Partido | undefined {
  return PARTIDOS.find((p) => p.slug === slug);
}

export function nombresPartidos(slugs: string[]): string {
  return slugs.map((s) => partidoPorSlug(s)?.siglas ?? s).join(", ");
}

export function recuentoPorEstado(): { estado: Estado; total: number }[] {
  const mapa = new Map<Estado, number>();
  for (const c of CASOS) mapa.set(c.estado, (mapa.get(c.estado) ?? 0) + 1);
  return [...mapa.entries()]
    .map(([estado, total]) => ({ estado, total }))
    .sort((a, b) => ESTADOS[a.estado].orden - ESTADOS[b.estado].orden);
}

export function ultimaActualizacion(): string {
  return CASOS.map((c) => c.actualizado).sort().at(-1) ?? "";
}

export interface PersonaEnCaso {
  nombre: string;
  papel: string;
  estado: Estado;
  detalle: string;
  caso: { slug: string; titulo: string };
  partidos: string[];
}

export function todasLasPersonas(): PersonaEnCaso[] {
  return CASOS.flatMap((c) =>
    c.personas.map((p) => ({ ...p, caso: { slug: c.slug, titulo: c.titulo }, partidos: c.partidos })),
  ).sort((a, b) => ESTADOS[a.estado].orden - ESTADOS[b.estado].orden || a.nombre.localeCompare(b.nombre, "es"));
}

/** Lo que ya ha pasado: los juicios y citas futuros no cuentan como novedad. */
export function ultimosMovimientos(n = 8) {
  const hoy = new Date().toISOString().slice(0, 10);
  return CASOS.flatMap((c) => c.hitos.map((h) => ({ ...h, caso: { slug: c.slug, titulo: c.titulo }, estado: c.estado })))
    .filter((m) => m.fecha <= hoy)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, n);
}

export function estadosPorPartido(slug: string) {
  const mapa = new Map<Estado, number>();
  for (const c of CASOS) if (c.partidos.includes(slug)) mapa.set(c.estado, (mapa.get(c.estado) ?? 0) + 1);
  return [...mapa.entries()]
    .map(([estado, total]) => ({ estado, total }))
    .sort((a, b) => ESTADOS[a.estado].orden - ESTADOS[b.estado].orden);
}
