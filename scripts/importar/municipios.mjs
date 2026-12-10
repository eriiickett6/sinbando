// Alcaldes y concejales de todos los ayuntamientos.
// Fuente: Ministerio de Política Territorial, consulta de concejales (https://concejales.redsara.es/consulta/),
// que enlaza un Excel con todos los cargos electos del mandato en curso.
import readXlsxFile from "read-excel-file/node";
import { readFile } from "node:fs/promises";
import { descargar, guardar, limpiar, log, RAIZ } from "./comun.mjs";

const CONSULTA = "https://concejales.redsara.es/consulta/";

const sinAcentos = (t) => limpiar(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const COLUMNAS = {
  ccaa: /comunidad/,
  provincia: /^provincia/,
  municipio: /^municipio/,
  ine: /codigo ine|^ine/,
  nombre: /^nombre/,
  apellido1: /1er apellido|primer apellido|apellido 1/,
  apellido2: /2o apellido|2º apellido|segundo apellido|apellido 2/,
  partido: /^partido|^lista|candidatura/,
  cargo: /^cargo/,
  posesion: /posesion/,
};

export function leerFilas(filas) {
  // El Excel trae unas filas de título antes de la cabecera: la buscamos.
  const iCabecera = filas.findIndex((f) => f.some((c) => /^municipio$/.test(sinAcentos(c))));
  if (iCabecera < 0) throw new Error("No encuentro la fila de cabecera (columna 'Municipio') en el Excel");
  const cabecera = filas[iCabecera].map(sinAcentos);
  const indice = {};
  for (const [clave, patron] of Object.entries(COLUMNAS)) indice[clave] = cabecera.findIndex((c) => patron.test(c));
  for (const necesaria of ["provincia", "municipio", "nombre", "partido", "cargo"]) {
    if (indice[necesaria] < 0) throw new Error(`Falta la columna ${necesaria} en el Excel. Cabecera: ${cabecera.join(" | ")}`);
  }
  const valor = (fila, clave) => (indice[clave] >= 0 ? limpiar(fila[indice[clave]]) : "");
  const municipios = new Map();
  for (const fila of filas.slice(iCabecera + 1)) {
    const municipio = valor(fila, "municipio");
    if (!municipio) continue;
    const ine = valor(fila, "ine").replace(/\D/g, "").padStart(5, "0");
    const clave = ine && ine !== "00000" ? ine : `${valor(fila, "provincia")}|${municipio}`;
    if (!municipios.has(clave)) {
      municipios.set(clave, {
        ine: ine && ine !== "00000" ? ine : null,
        nombre: municipio,
        provincia: valor(fila, "provincia"),
        ccaa: valor(fila, "ccaa"),
        cargos: [],
      });
    }
    const cargo = valor(fila, "cargo");
    const persona = {
      nombre: [valor(fila, "nombre"), valor(fila, "apellido1"), valor(fila, "apellido2")].filter(Boolean).join(" "),
      partido: valor(fila, "partido"),
      cargo,
    };
    municipios.get(clave).cargos.push(persona);
  }
  return [...municipios.values()].map((m) => {
    const alcalde = m.cargos.find((c) => /^alcalde/i.test(c.cargo) || /^presidente/i.test(c.cargo)) ?? null;
    return { ...m, alcalde };
  });
}

export async function todo() {
  try {
    const html = await descargar(CONSULTA);
    const href =
      /id=["']concejales_legislatura["'][^>]*href=["']([^"']+)["']/.exec(html)?.[1] ??
      /href=["']([^"']+)["'][^>]*id=["']concejales_legislatura["']/.exec(html)?.[1] ??
      /href=["']([^"']+\.xlsx[^"']*)["']/i.exec(html)?.[1];
    if (!href) throw new Error("No encuentro el enlace al Excel de concejales en la página de consulta");
    const url = new URL(href.replace(/&amp;/g, "&"), CONSULTA).toString();
    const libro = await descargar(url, { binario: true });
    const resultado = await readXlsxFile(libro);
    // Según la versión, la librería devuelve las filas o una lista de hojas.
    const filas = Array.isArray(resultado[0]?.data) ? resultado[0].data : resultado;
    const municipios = leerFilas(filas);
    // Completa con la lista del INE los municipios que no traiga el Excel, para que salgan todos.
    try {
      const lista = JSON.parse(await readFile(`${RAIZ}/datos/semilla/municipios/municipios.json`, "utf8")).municipios;
      const tengo = new Set(municipios.map((m) => m.ine).filter(Boolean));
      for (const m of lista) if (!tengo.has(m.ine)) municipios.push(m);
    } catch (err) {
      log(`Municipios: no pude leer la lista del INE (${err.message})`);
    }
    const concejales = municipios.reduce((t, m) => t + m.cargos.length, 0);
    if (municipios.length < 7000) log(`Aviso: solo ${municipios.length} municipios en el Excel`);
    await guardar("municipios/municipios.json", { actualizado: new Date().toISOString(), fuente: url, municipios });
    log(`Municipios: ${municipios.length} ayuntamientos y ${concejales} cargos`);
  } catch (err) {
    log(`Municipios: ERROR ${err.message}`);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await todo();
