import "server-only";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { GOBIERNO } from "@/lib/data/gobierno-central";
import { cargoVisible, clavePartido, creditos, diputados, normaliza, nombreCorto, PARTIDOS_XVI, rutaImagen, type Credito } from "@/lib/diputados";
import { cargoSenador, senadoXVI } from "@/lib/senadores";

const CARPETA = path.join(process.cwd(), "datos/vivos/imagenes");

export interface ConFoto { slug: string; nombre: string; detalle: string; href: string; prioridad: boolean; busqueda: string; foto: boolean }

// Commons busca por el nombre de uso: sin el segundo apellido hay muchos más resultados
function paraBuscar(p: { nombre: string; conocido?: string }) {
  if (p.conocido) return p.conocido;
  const w = p.nombre.split(" ");
  if (w.length > 2) w.pop();
  while (w.length > 2 && /^\p{Ll}/u.test(w[w.length - 1])) w.pop();
  return w.join(" ");
}

/** Todas las personas con ficha. Las que más se visitan (Gobierno, Mesas y portavoces), primero. */
export function personas(): ConFoto[] {
  const m = new Map<string, ConFoto>();
  const cred = creditos();
  const pon = (p: { slug: string; nombre: string; conocido?: string }, detalle: string, href: string, prioridad: boolean) => {
    if (!m.has(p.slug)) m.set(p.slug, { slug: p.slug, nombre: nombreCorto(p), detalle, href, prioridad, busqueda: paraBuscar(p), foto: !!cred[p.slug] && !!rutaImagen("fotos", p.slug) });
  };
  for (const g of GOBIERNO) pon({ slug: g.diputado ?? g.senador ?? normaliza(g.nombre).replace(/ /g, "-"), nombre: g.nombre }, g.cargo, g.diputado ? `/congreso/${g.diputado}` : g.senador ? `/senado/${g.senador}` : "/sueldos", true);
  for (const d of diputados().lista) pon(d, cargoVisible(d) ?? `${d.partido}, Congreso, ${d.provincia}`, `/congreso/${d.slug}`, !!cargoVisible(d));
  for (const s of senadoXVI().lista) pon(s, cargoSenador(s) ?? `${s.partido}, Senado, ${s.provincia}`, `/senado/${s.slug}`, !!cargoSenador(s));
  return [...m.values()].sort((a, b) => Number(b.prioridad) - Number(a.prioridad));
}

export function partidosConLogo() {
  const m = new Map<string, { slug: string; nombre: string; foto: boolean }>();
  // PSOE y aliados, IU, Comuns… comparten color con otro partido, pero no logo: solo cuenta el primero de cada clave
  for (const [siglas, p] of Object.entries(PARTIDOS_XVI)) if (!m.has(p.clave)) m.set(p.clave, { slug: clavePartido(siglas), nombre: siglas, foto: !!rutaImagen("logos", p.clave) });
  return [...m.values()];
}

function borrarArchivos(tipo: "fotos" | "logos", slug: string) {
  for (const e of ["webp", "jpg", "png"]) rmSync(path.join(CARPETA, tipo, `${slug}.${e}`), { force: true });
}
function guardarCreditos(c: Record<string, Credito | string>) {
  mkdirSync(CARPETA, { recursive: true });
  const f = path.join(CARPETA, "creditos.json");
  writeFileSync(`${f}.tmp`, JSON.stringify(c, null, 1));
  renameSync(`${f}.tmp`, f);
}

/** Vuelve a codificar la imagen: así se quitan los metadatos (GPS, cámara) y cualquier cosa que no sea imagen. */
export async function guardarImagen(tipo: "fotos" | "logos", slug: string, original: Buffer, credito?: Credito) {
  const img = sharp(original, { limitInputPixels: 20_000_000 }).rotate();
  const final = tipo === "fotos"
    ? await img.resize(400, 400, { fit: "cover", position: "top" }).webp({ quality: 82 }).toBuffer()
    : await img.resize(400, 160, { fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer();
  const carpeta = path.join(CARPETA, tipo);
  mkdirSync(carpeta, { recursive: true });
  const destino = path.join(carpeta, `${slug}.webp`);
  writeFileSync(`${destino}.tmp`, final);
  borrarArchivos(tipo, slug);
  renameSync(`${destino}.tmp`, destino);
  if (credito) guardarCreditos({ ...creditos(), [slug]: credito });
}

export function borrarImagen(tipo: "fotos" | "logos", slug: string) {
  borrarArchivos(tipo, slug);
  if (tipo === "fotos" && existsSync(path.join(CARPETA, "creditos.json"))) {
    const c = { ...creditos() };
    delete c[slug];
    guardarCreditos(c);
  }
}
