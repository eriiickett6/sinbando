import "server-only";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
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
  modelo?: string;
}

const RELATIVO = "noticias/noticias.json";

export function todasLasNoticias(): Noticia[] {
  return leerDatos<Noticia[]>(RELATIVO)?.datos ?? [];
}

export function noticiasPublicadas(): Noticia[] {
  return todasLasNoticias()
    .filter((n) => n.estado === "publicada")
    .sort((a, b) => (b.publicada ?? b.creada).localeCompare(a.publicada ?? a.creada));
}

export function noticia(slug: string): Noticia | undefined {
  return todasLasNoticias().find((n) => n.slug === slug);
}

/** Cambia el estado de una noticia (lo usa el panel de administración). */
export function cambiarEstado(slug: string, estado: EstadoNoticia, cambios?: Partial<Pick<Noticia, "titulo" | "entradilla">>) {
  const lista = [...todasLasNoticias()];
  const i = lista.findIndex((n) => n.slug === slug);
  if (i < 0) return false;
  lista[i] = {
    ...lista[i],
    ...cambios,
    estado,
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
