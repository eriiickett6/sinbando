// Senado: senadores y votaciones del Pleno.
// Fuente: datos abiertos del Senado (https://www.senado.es/web/relacionesciudadanos/datosabiertos).
// El formato XML del Senado está poco documentado, así que la lectura es tolerante y avisa en el registro.
import { XMLParser } from "fast-xml-parser";
import { descargar, esperar, guardar, leer, limpiar, log } from "./comun.mjs";

const WEB = "https://www.senado.es";
const xml = new XMLParser({ ignoreAttributes: true, trimValues: true, parseTagValue: false });
const lista = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

// Busca recursivamente todos los nodos con un nombre dado.
function buscar(nodo, nombre, salida = []) {
  if (!nodo || typeof nodo !== "object") return salida;
  for (const [k, v] of Object.entries(nodo)) {
    if (k === nombre) salida.push(...lista(v));
    for (const hijo of lista(v)) buscar(hijo, nombre, salida);
  }
  return salida;
}

const campo = (obj, patron) => {
  const clave = Object.keys(obj ?? {}).find((k) => patron.test(k));
  return clave ? limpiar(typeof obj[clave] === "object" ? Object.values(obj[clave]).join(" ") : obj[clave]) : "";
};

async function legislaturaActual() {
  for (const leg of [17, 16, 15]) {
    try {
      const doc = xml.parse(await descargar(`${WEB}/web/ficopendataservlet?tipoFich=10&legis=${leg}`, { intentos: 2 }));
      const senadores = buscar(doc, "senador");
      if (senadores.length > 100) return { leg, senadores };
    } catch {}
  }
  throw new Error("No encuentro la lista de senadores de ninguna legislatura reciente");
}

export async function senadores() {
  const { leg, senadores } = await legislaturaActual();
  const vistos = new Map();
  for (const s of senadores) {
    const nombre = limpiar(`${s.nombre ?? ""} ${s.apellidos ?? ""}`);
    if (!nombre) continue;
    vistos.set(nombre, {
      nombre,
      procedencia: limpiar(s.procedTipo), // Electo / Designado
      lugar: limpiar(String(s.procedLugar ?? "").replace(/.+: /, "")),
      grupo: limpiar(s.grupoNombre),
      grupoSiglas: limpiar(s.grupoSiglas),
      // Si el XML trae fecha de baja la guardamos, para no mostrar como actuales a quienes ya no lo son.
      baja: limpiar(s.fechaBaja ?? s.fechaBajaSenador ?? "") || null,
    });
  }
  const todos = [...vistos.values()];
  await guardar("senado/senadores.json", { actualizado: new Date().toISOString(), legislatura: leg, senadores: todos });
  log(`Senado: legislatura ${leg}, ${todos.length} senadores`);
  return leg;
}

const VOTO = (v) => {
  const t = limpiar(v).toLowerCase();
  if (/^s[ií]/.test(t)) return "S";
  if (/^no vot/.test(t)) return "X";
  if (/^no/.test(t)) return "N";
  if (/^abst/.test(t)) return "A";
  return "?";
};

export async function votaciones(leg) {
  const previo = (await leer(`senado/votaciones-${leg}.json`)) ?? { sesiones: {} };
  const sesiones = previo.sesiones ?? {};
  // Las sesiones ya guardadas no cambian salvo la última.
  const conocidas = Object.keys(sesiones).map(Number).sort((a, b) => a - b);
  let sesion = Math.max(1, (conocidas.at(-1) ?? 1));
  let fallos = 0;
  while (fallos < 6 && sesion < 400) {
    try {
      const doc = xml.parse(await descargar(`${WEB}/legis${leg}/votaciones/ses_${sesion}.xml`, { intentos: 2 }));
      const fecha = limpiar(buscar(doc, "fecha_sesion")[0]);
      const votos = buscar(doc, "votacion").map((v) => {
        const emitidos = buscar(v, "VotoSenador").map((x) => ({
          n: campo(x, /nombre|senador|apellid/i),
          g: campo(x, /grupo/i),
          v: VOTO(campo(x, /^voto|votoSenador|sentido/i)),
        }));
        return {
          num: Number(limpiar(v.num_vot)) || null,
          titulo: limpiar(v.tit_vot),
          seccion: limpiar(v.tit_sec),
          expediente: limpiar(v.num_exp) || null,
          fecha: limpiar(v.fecha_v) || fecha,
          totales: {
            presentes: Number(v.tot_presentes) || 0,
            si: Number(v.tot_afirmativos) || 0,
            no: Number(v.tot_negativos) || 0,
            abst: Number(v.tot_abstenciones) || 0,
            novotan: Number(v.tot_novotan) || 0,
          },
          votos: emitidos,
        };
      });
      if (votos.length) sesiones[sesion] = { fecha, votaciones: votos };
      fallos = 0;
      await esperar(250);
    } catch (err) {
      if (err.estado !== 404) log(`  Senado sesión ${sesion}: ${err.message}`);
      fallos++;
    }
    sesion++;
  }
  const n = Object.values(sesiones).reduce((t, s) => t + s.votaciones.length, 0);
  await guardar(`senado/votaciones-${leg}.json`, { actualizado: new Date().toISOString(), legislatura: leg, sesiones });
  log(`Senado: ${Object.keys(sesiones).length} sesiones con ${n} votaciones`);
}

export async function todo() {
  let leg;
  try {
    leg = await senadores();
  } catch (err) {
    log(`Senado senadores: ERROR ${err.message}`);
    process.exitCode = 1;
  }
  if (leg) {
    try {
      await votaciones(leg);
    } catch (err) {
      log(`Senado votaciones: ERROR ${err.message}`);
      process.exitCode = 1;
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await todo();
