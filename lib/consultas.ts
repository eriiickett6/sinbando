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
