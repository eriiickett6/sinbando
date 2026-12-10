// Utilidades comunes de los importadores de datos oficiales.
// Se ejecutan en el servidor (cron nocturno). Escriben en datos/vivos, que no está en git.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DATOS = process.env.DATOS_DIR ? path.resolve(process.env.DATOS_DIR) : path.join(RAIZ, "datos", "vivos");

// Algunas webs oficiales devuelven 403 a clientes sin un User-Agent de navegador.
const CABECERAS = {
  "User-Agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 SinBando/1.0 (+datos abiertos)",
  "Accept-Language": "es-ES,es;q=0.9",
};

export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export async function descargar(url, { intentos = 4, referer, binario = false, cabeceras = {} } = {}) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { ...CABECERAS, ...(referer ? { Referer: referer } : {}), ...cabeceras }, signal: AbortSignal.timeout(60000) });
      if (!res.ok) {
        const error = new Error(`GET ${url.slice(0, 120)} -> ${res.status}`);
        error.estado = res.status;
        error.espera = Number(res.headers.get("retry-after")) || 0;
        throw error;
      }
      return binario ? Buffer.from(await res.arrayBuffer()) : await res.text();
    } catch (err) {
      // Un 404 o un 403 (bloqueo) no se arreglan reintentando.
      if (err.estado === 404 || err.estado === 403 || i >= intentos) throw err;
      // 429 = demasiadas peticiones: se espera lo que pida el servidor (o 30 s, 60 s...).
      await esperar(err.estado === 429 ? Math.max(err.espera * 1000, 30000 * i) : 800 * i);
    }
  }
}

export async function descargarJSON(url, opciones) {
  return JSON.parse(await descargar(url, opciones));
}

export async function guardar(relativo, datos) {
  const destino = path.join(DATOS, relativo);
  await mkdir(path.dirname(destino), { recursive: true });
  const temporal = `${destino}.${process.pid}.tmp`;
  await writeFile(temporal, JSON.stringify(datos));
  // Se renombra al final para que la web nunca lea un fichero a medias.
  await rename(temporal, destino);
}

export async function leer(relativo) {
  try {
    return JSON.parse(await readFile(path.join(DATOS, relativo), "utf8"));
  } catch {
    return undefined;
  }
}

export async function enParalelo(elementos, limite, fn) {
  const salida = new Array(elementos.length);
  let siguiente = 0;
  await Promise.all(
    Array.from({ length: Math.min(limite, elementos.length) }, async () => {
      while (siguiente < elementos.length) {
        const i = siguiente++;
        salida[i] = await fn(elementos[i], i);
      }
    }),
  );
  return salida;
}

export const limpiar = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

export const romano = (n) => {
  const tabla = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let s = "";
  for (const [v, r] of tabla) while (n >= v) (s += r), (n -= v);
  return s;
};

// dd/mm/aaaa (con o sin ceros) -> aaaa-mm-dd
export function fechaISO(texto) {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(texto ?? ""));
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}

export const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
