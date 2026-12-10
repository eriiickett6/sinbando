import "server-only";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

// Datos oficiales importados cada noche por scripts/importar (datos/vivos, fuera de git).
// Si todavía no se han importado, se usa la copia de arranque de datos/semilla.
const RAIZ = path.join(process.cwd(), "datos");
const cache = new Map<string, { mtime: number; datos: unknown }>();

export function leerDatos<T>(relativo: string): { datos: T; origen: "vivos" | "semilla" } | undefined {
  for (const origen of ["vivos", "semilla"] as const) {
    const ruta = path.join(RAIZ, origen, relativo);
    let mtime: number;
    try {
      mtime = statSync(ruta).mtimeMs;
    } catch {
      continue;
    }
    const guardado = cache.get(ruta);
    if (guardado && guardado.mtime === mtime) return { datos: guardado.datos as T, origen };
    try {
      const datos = JSON.parse(readFileSync(ruta, "utf8")) as T;
      cache.set(ruta, { mtime, datos });
      return { datos, origen };
    } catch {
      continue;
    }
  }
  return undefined;
}

// ---------- Tipos ----------
export interface Totales {
  presentes: number;
  si: number;
  no: number;
  abst: number;
  novotan: number;
  asentimiento?: boolean;
}
export type VotoGrupo = { S: number; N: number; A: number; X: number };
export interface VotacionResumen {
  id: string;
  fecha: string;
  num: number;
  encabezado: string;
  titulo: string;
  subtitulo: string;
  expediente: string | null;
  totales: Totales;
  aprobada: boolean;
  grupos: Record<string, VotoGrupo> | null;
}
interface DiaCongreso {
  fecha: string;
  legislatura: string;
  sesion: number | null;
  diputados: { n: string; g: string }[];
  votaciones: { num: number; votos: string; fuente: string | null; totales: Totales }[];
}
export interface DiputadoCongreso {
  nombre: string;
  circunscripcion: string;
  formacion: string;
  grupo: string;
  alta: string | null;
}
export interface Iniciativa {
  expediente: string;
  legislatura: string;
  tipo: string;
  titulo: string;
  autores: string[];
  presentada: string | null;
  situacion: string;
  resultado: string | null;
  comision: string | null;
  url: string;
}
export interface Ley {
  numero: string;
  titulo: string;
  tipo: string;
  fecha: string | null;
  boletin: string;
  pdf: string;
}
export interface Cargo {
  nombre: string;
  partido: string;
  cargo: string;
}
export interface Municipio {
  ine: string | null;
  nombre: string;
  provincia: string;
  ccaa: string;
  cargos: Cargo[];
  alcalde: Cargo | null;
}
export interface Senador {
  nombre: string;
  procedencia: string;
  lugar: string;
  grupo: string;
  grupoSiglas: string;
  baja: string | null;
}
export interface VotacionSenado {
  num: number | null;
  titulo: string;
  seccion: string;
  expediente: string | null;
  fecha: string;
  totales: Totales;
  votos: { n: string; g: string; v: string }[];
}

// ---------- Congreso ----------
export function votacionesCongreso() {
  const r = leerDatos<{ actualizado: string; legislatura: string; votaciones: VotacionResumen[] }>("congreso/votaciones.json");
  return r ? { ...r.datos, origen: r.origen } : undefined;
}

export function votacionCongreso(id: string) {
  const indice = votacionesCongreso();
  const resumen = indice?.votaciones.find((v) => v.id === id);
  if (!resumen || !indice) return undefined;
  const dia = leerDatos<DiaCongreso>(`congreso/dias/${indice.legislatura}/${resumen.fecha}.json`)?.datos;
  const detalle = dia?.votaciones.find((v) => v.num === resumen.num);
  const votos =
    dia && detalle?.votos
      ? dia.diputados.map((d, i) => ({ nombre: d.n, grupo: d.g, voto: detalle.votos[i] })).filter((v) => v.voto && v.voto !== ".")
      : [];
  return { resumen, votos, fuente: detalle?.fuente ?? null, legislatura: indice.legislatura, sesion: dia?.sesion ?? null };
}

export function diputadosCongreso() {
  return leerDatos<{ actualizado: string; fuente: string; nota?: string; diputados: DiputadoCongreso[] }>("congreso/diputados.json")?.datos;
}

export function iniciativasCongreso() {
  return leerDatos<{ actualizado: string; iniciativas: Iniciativa[] }>("congreso/iniciativas.json")?.datos;
}

export function leyesAprobadas() {
  return leerDatos<{ actualizado: string; leyes: Ley[] }>("congreso/leyes.json")?.datos;
}

// ---------- Senado ----------
export function senadores() {
  return leerDatos<{ actualizado: string; legislatura: number; senadores: Senador[] }>("senado/senadores.json")?.datos;
}

export function votacionesSenado() {
  const s = senadores();
  if (!s) return undefined;
  const r = leerDatos<{ actualizado: string; sesiones: Record<string, { fecha: string; votaciones: VotacionSenado[] }> }>(
    `senado/votaciones-${s.legislatura}.json`,
  )?.datos;
  if (!r) return undefined;
  const lista = Object.entries(r.sesiones).flatMap(([sesion, ses]) =>
    ses.votaciones.map((v, i) => ({ ...v, id: `${sesion}-${v.num ?? i + 1}`, sesion: Number(sesion) })),
  );
  return { actualizado: r.actualizado, votaciones: lista.sort((a, b) => b.sesion - a.sesion || (b.num ?? 0) - (a.num ?? 0)) };
}

// ---------- Municipios ----------
export function municipios() {
  return leerDatos<{ actualizado: string; fuente: string; soloLista?: boolean; municipios: Municipio[] }>("municipios/municipios.json")?.datos;
}

export const idMunicipio = (m: Municipio) =>
  m.ine ??
  `${m.provincia}-${m.nombre}`
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

export function municipioPorId(id: string) {
  return municipios()?.municipios.find((m) => idMunicipio(m) === id);
}

export function estadoImportacion() {
  return leerDatos<Record<string, { ok: boolean; fecha: string } | number>>("estado.json")?.datos;
}

// ---------- Parlamentos autonómicos ----------
export interface DiputadoAutonomico {
  nombre: string;
  grupo: string | null;
  partido: string | null;
  inicio: string;
  wikidata: string;
}
export function diputadosAutonomicos() {
  return leerDatos<{ actualizado: string; fuente: string; parlamentos: Record<string, DiputadoAutonomico[]> }>("autonomicos/diputados.json")?.datos;
}

// ---------- Contratos municipales ----------
export interface ContratoMunicipal {
  id: string;
  ine: string;
  organo: string;
  titulo: string;
  tipo: string | null;
  estado: string;
  importe: number | null;
  adjudicatario: string | null;
  importeAdjudicado: number | null;
  actualizado: string;
  enlace: string | null;
}
export function contratosMunicipales() {
  return leerDatos<{ actualizado: string; fuente: string; municipios: Record<string, ContratoMunicipal[]> }>("contratos/municipios.json")?.datos;
}
