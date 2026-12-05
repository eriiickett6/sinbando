// Descarga una copia de los documentos oficiales públicos (PDF) que citan las fichas.
// Uso (antes de npm run build):  node scripts/descargar-documentos.mjs
// Solo descarga PDFs de dominios oficiales. Guarda cada archivo en public/documentos/
// y su huella SHA-256 en public/documentos/manifest.json, para demostrar que no se ha modificado.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DATOS = path.join(RAIZ, "lib", "data");
const DESTINO = path.join(RAIZ, "public", "documentos");
const OFICIALES = ["boe.es", "www.boe.es", "bde.es", "www.bde.es", "poderjudicial.es", "www.poderjudicial.es", "congreso.es", "www.congreso.es", "tcu.es", "www.tcu.es"];
const MAX_BYTES = 25 * 1024 * 1024;

export function nombreArchivo(url) {
  const u = new URL(url);
  return (u.hostname.replace(/^www\./, "") + u.pathname).replace(/[^a-zA-Z0-9.-]+/g, "_").replace(/_+/g, "_");
}

async function urlsDeLosDatos() {
  const urls = new Set();
  for (const f of await readdir(DATOS)) {
    if (!f.endsWith(".ts")) continue;
    const texto = await readFile(path.join(DATOS, f), "utf8");
    for (const m of texto.matchAll(/https:\/\/[^\s"'`]+\.pdf/g)) {
      const u = new URL(m[0]);
      if (OFICIALES.includes(u.hostname)) urls.add(u.href);
    }
  }
  return [...urls];
}

async function main() {
  await mkdir(DESTINO, { recursive: true });
  const rutaManifest = path.join(DESTINO, "manifest.json");
  let manifest = {};
  try {
    manifest = JSON.parse(await readFile(rutaManifest, "utf8"));
  } catch {}

  for (const url of await urlsDeLosDatos()) {
    const archivo = nombreArchivo(url);
    if (manifest[url]) {
      console.log("ya está:", archivo);
      continue;
    }
    try {
      const r = await fetch(url, { headers: { "User-Agent": "SinBando-archivo/1.0" }, redirect: "follow" });
      const tipo = r.headers.get("content-type") ?? "";
      if (!r.ok || !tipo.includes("pdf")) throw new Error(`respuesta ${r.status} ${tipo}`);
      const datos = Buffer.from(await r.arrayBuffer());
      if (datos.length > MAX_BYTES) throw new Error("demasiado grande");
      if (datos.subarray(0, 5).toString() !== "%PDF-") throw new Error("no es un PDF");
      const tmp = path.join(DESTINO, archivo + ".tmp");
      await writeFile(tmp, datos);
      await rename(tmp, path.join(DESTINO, archivo));
      manifest[url] = {
        archivo,
        bytes: datos.length,
        sha256: createHash("sha256").update(datos).digest("hex"),
        descargado: new Date().toISOString().slice(0, 10),
      };
      console.log("descargado:", archivo);
    } catch (e) {
      console.warn("no se pudo descargar", url, "-", e.message);
    }
  }
  await writeFile(rutaManifest, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Listo: ${Object.keys(manifest).length} documentos en public/documentos`);
}

main();
