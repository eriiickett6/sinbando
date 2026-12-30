import "server-only";
import { appendFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { TITULAR } from "@/lib/monetizacion";

// Anuncios vendidos directamente a una marca, sin Google de por medio. Se gestionan en
// datos/vivos/patrocinios.json (hay un ejemplo en datos/ejemplo-patrocinios.json) y tienen preferencia sobre AdSense.
const esquema = z.array(
  z.object({
    id: z.string().regex(/^[a-z0-9-]{3,60}$/),
    marca: z.string().min(2).max(60),
    titulo: z.string().min(3).max(90),
    texto: z.string().max(200).default(""),
    boton: z.string().max(30).default("Saber más"),
    url: z.string().regex(/^https:\/\/[^\s"'<>]+$/),
    huecos: z.array(z.enum(["horizontal", "lateral", "articulo"])).min(1),
    desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
);
export type Patrocinio = z.infer<typeof esquema>[number];

const ARCHIVO = path.join(process.cwd(), "datos/vivos/patrocinios.json");
const CLICS = path.join(process.cwd(), "datos/vivos/patrocinios-clics.log");
let cache: { mtime: number; datos: Patrocinio[] } | undefined;

export function patrocinios(): Patrocinio[] {
  if (!TITULAR) return [];
  try {
    const mtime = statSync(ARCHIVO).mtimeMs;
    if (cache?.mtime === mtime) return cache.datos;
    const r = esquema.safeParse(JSON.parse(readFileSync(ARCHIVO, "utf8")));
    if (!r.success) console.error("patrocinios.json no es válido:", r.error.issues[0]?.path.join("."), r.error.issues[0]?.message);
    cache = { mtime, datos: r.success ? r.data : [] };
    return cache.datos;
  } catch {
    return [];
  }
}

export function patrocinioPara(hueco: Patrocinio["huecos"][number]): Patrocinio | undefined {
  const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const activos = patrocinios().filter((p) => p.huecos.includes(hueco) && p.desde <= hoy && hoy <= p.hasta);
  return activos[Math.floor(Math.random() * activos.length)];
}

/** Se guarda solo el día y el anuncio. Nada de la persona que hace clic. */
export function apuntarClic(id: string) {
  try {
    mkdirSync(path.dirname(CLICS), { recursive: true });
    appendFileSync(CLICS, `${new Date().toISOString().slice(0, 10)} ${id}\n`);
  } catch (e) {
    console.error("No se pudo apuntar el clic", e);
  }
}

export function clicsPorPatrocinio(): Record<string, number> {
  const r: Record<string, number> = {};
  try {
    for (const l of readFileSync(CLICS, "utf8").split("\n")) {
      const id = l.split(" ")[1];
      if (id) r[id] = (r[id] ?? 0) + 1;
    }
  } catch {
    /* todavía no hay clics */
  }
  return r;
}
