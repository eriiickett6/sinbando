import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CASOS } from "./data/casos";
import { DEUDA_FUENTE, DEUDA_TOTAL } from "./data/deuda";
import { PACTOS } from "./data/pactos";

export interface Documento {
  url: string;
  titulo: string;
  organismo: string;
  formato: "PDF" | "Página web";
  casos: { slug: string; titulo: string }[];
  copia?: { href: string; sha256: string; bytes: number; descargado: string };
}

const ORGANISMOS: Record<string, string> = {
  "boe.es": "Boletín Oficial del Estado",
  "poderjudicial.es": "Consejo General del Poder Judicial",
  "bde.es": "Banco de España",
  "congreso.es": "Congreso de los Diputados",
  "tcu.es": "Tribunal de Cuentas",
};

function organismo(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return ORGANISMOS[host] ?? host;
}

function leerManifest(): Record<string, { archivo: string; sha256: string; bytes: number; descargado: string }> {
  try {
    return JSON.parse(readFileSync(path.join(process.cwd(), "public", "documentos", "manifest.json"), "utf8"));
  } catch {
    return {};
  }
}

// Todos los documentos oficiales que citan las fichas, sin repetir
export function documentosOficiales(): Documento[] {
  const manifest = leerManifest();
  const mapa = new Map<string, Documento>();
  const añadir = (url: string, titulo: string, caso?: { slug: string; titulo: string }) => {
    const doc = mapa.get(url) ?? {
      url,
      titulo,
      organismo: organismo(url),
      formato: url.toLowerCase().endsWith(".pdf") ? "PDF" : "Página web",
      casos: [],
    };
    if (caso && !doc.casos.some((c) => c.slug === caso.slug)) doc.casos.push(caso);
    const m = manifest[url];
    if (m) doc.copia = { href: `/documentos/${m.archivo}`, sha256: m.sha256, bytes: m.bytes, descargado: m.descargado };
    mapa.set(url, doc);
  };

  for (const c of CASOS) {
    for (const f of c.fuentes) if (f.tipo === "oficial") añadir(f.url, f.titulo, { slug: c.slug, titulo: c.titulo });
  }
  añadir(DEUDA_FUENTE.url, DEUDA_FUENTE.titulo);
  añadir(DEUDA_TOTAL.aappFuente, "Banco de España, deuda de las Administraciones Públicas, septiembre de 2026");
  for (const p of PACTOS) if (p.fuente && new URL(p.fuente.url).hostname.endsWith("boe.es")) añadir(p.fuente.url, p.fuente.titulo);

  return [...mapa.values()].sort((a, b) => a.organismo.localeCompare(b.organismo, "es") || a.titulo.localeCompare(b.titulo, "es"));
}

export function copiaLocal(url: string) {
  const m = leerManifest()[url];
  return m ? `/documentos/${m.archivo}` : undefined;
}
