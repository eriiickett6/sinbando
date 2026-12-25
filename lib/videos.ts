import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

// Vídeos grabados antes de la última sentencia: cuentan una situación judicial que ya no es cierta.
// Se ocultan hasta rehacerlos. Quita el caso de la lista cuando subas el vídeo nuevo.
const DESACTUALIZADOS = new Set(["kitchen", "lezo-campo-de-golf"]);

function buscar(carpeta: string, slug: string) {
  if (DESACTUALIZADOS.has(slug)) return undefined;
  const mp4 = `/${carpeta}/${slug}.mp4`;
  const poster = `/${carpeta}/${slug}.jpg`;
  const raiz = path.join(process.cwd(), "public");
  if (!existsSync(path.join(raiz, mp4))) return undefined;
  return { mp4, poster: existsSync(path.join(raiz, poster)) ? poster : undefined };
}

// Vídeo vertical para redes (public/videos)
export const videoDeCaso = (slug: string) => buscar("videos", slug);

// Documental horizontal (public/documentales)
export const documentalDeCaso = (slug: string) => buscar("documentales", slug);
