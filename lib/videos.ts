import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

// Devuelve las rutas del vídeo vertical y su portada si existen en public/videos
export function videoDeCaso(slug: string) {
  const mp4 = `/videos/${slug}.mp4`;
  const poster = `/videos/${slug}.jpg`;
  const carpeta = path.join(process.cwd(), "public");
  if (!existsSync(path.join(carpeta, mp4))) return undefined;
  return { mp4, poster: existsSync(path.join(carpeta, poster)) ? poster : undefined };
}
