import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

function buscar(carpeta: string, slug: string) {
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
