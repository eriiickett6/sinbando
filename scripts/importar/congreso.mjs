// Congreso de los Diputados: diputados en activo, votaciones del Pleno, iniciativas y leyes.
// Fuente: https://www.congreso.es/es/opendata (datos abiertos oficiales).
import { readdir } from "node:fs/promises";
import path from "node:path";
import { DATOS, descargar, descargarJSON, enParalelo, fechaISO, guardar, leer, limpiar, log, romano } from "./comun.mjs";

const WEB = "https://www.congreso.es";
const REF = `${WEB}/es/datos-abiertos`;

// ---------- Diputados ----------
export async function diputados() {
  const html = await descargar(`${WEB}/es/opendata/diputados`, { referer: REF });
  const enlace = /\/webpublica\/opendata\/diputados\/DiputadosActivos__\d+\.json/.exec(html)?.[0];
  if (!enlace) throw new Error("No encuentro el enlace a DiputadosActivos en la página de datos abiertos");
  const filas = await descargarJSON(WEB + enlace, { referer: REF });
  const lista = filas.map((f) => ({
    nombre: limpiar(f.NOMBRE),
    circunscripcion: limpiar(f.CIRCUNSCRIPCION),
    formacion: limpiar(f.FORMACIONELECTORAL),
    grupo: limpiar(f.GRUPOPARLAMENTARIO),
    alta: fechaISO(f.FECHAALTA),
  }));
  if (lista.length < 50) log(`Aviso: solo hay ${lista.length} diputados en activo (¿Cortes disueltas? Queda la Diputación Permanente).`);
  await guardar("congreso/diputados.json", { actualizado: new Date().toISOString(), fuente: WEB + enlace, diputados: lista });
  log(`Congreso: ${lista.length} diputados`);
}

// ---------- Votaciones ----------
const VOTO = { "sí": "S", si: "S", no: "N", "abstención": "A", abstencion: "A", "no vota": "X" };

function enlacesDelDia(html) {
  // El JSON de cada votación no dice a qué expediente pertenece; la página del día sí,
  // como texto "(Núm. expte. 121/000079)" justo antes del bloque de votaciones.
  const marcas = [
    ...html.matchAll(/\(N(?:ú|&uacute;|&#250;)m\. expte\.\s*(\d{3}\/\d{6})\)/g),
    ...html.matchAll(/\/webpublica\/opendata\/votaciones\/[^"'\s]+?\.json/g),
  ].sort((a, b) => a.index - b.index);
  const salida = [];
  let expediente = null;
  for (const m of marcas) {
    if (m[0].startsWith("(")) expediente = m[1];
    else if (!salida.some((s) => s.url === WEB + m[0])) salida.push({ url: WEB + m[0], expediente });
  }
  return salida;
}

export async function votaciones() {
  const portada = await descargar(`${WEB}/es/opendata/votaciones`, { referer: REF });
  const legNum = Number(/<option[^>]*selected[^>]*value="(\d+)"/.exec(portada)?.[1] ?? /<option[^>]*value="(\d+)"[^>]*selected/.exec(portada)?.[1]);
  if (!legNum) throw new Error("No puedo leer la legislatura actual en la página de votaciones");
  const legislatura = romano(legNum);
  const dias = [...(/diasVotaciones\s*=\s*\[([^\]]*)\]/.exec(portada)?.[1] ?? "").matchAll(/(\d{4})(\d{2})(\d{2})/g)]
    .map((m) => `${m[1]}-${m[2]}-${m[3]}`)
    .sort();
  if (!dias.length) throw new Error("La página de votaciones no lista días con votaciones");

  const carpeta = `congreso/dias/${legislatura}`;
  let existentes = new Set();
  try {
    existentes = new Set((await readdir(path.join(DATOS, carpeta))).map((f) => f.replace(".json", "")));
  } catch {}
  // Los días pasados no cambian; el último puede ganar votaciones.
  const pendientes = dias.filter((d, i) => !existentes.has(d) || i === dias.length - 1);
  log(`Congreso: legislatura ${legislatura}, ${dias.length} días con votaciones, ${pendientes.length} por descargar`);

  for (const dia of pendientes) {
    const [a, m, d] = dia.split("-");
    const url = `${WEB}/es/opendata/votaciones?p_p_id=votaciones&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&targetLegislatura=${legislatura}&targetDate=${d}/${m}/${a}`;
    try {
      const enlaces = enlacesDelDia(await descargar(url, { referer: REF }));
      if (!enlaces.length) {
        log(`  ${dia}: sin votaciones en datos abiertos`);
        continue;
      }
      const brutos = await enParalelo(enlaces, 4, ({ url }) => descargarJSON(url, { referer: REF }));
      await guardar(`${carpeta}/${dia}.json`, construirDia(dia, legislatura, brutos, enlaces));
      log(`  ${dia}: ${brutos.length} votaciones`);
    } catch (err) {
      log(`  ${dia}: error ${err.message}`);
    }
  }
  await construirIndice(legislatura);
}

export function construirDia(dia, legislatura, brutos, enlaces) {
  const plantilla = new Map();
  for (const b of brutos) for (const v of b.votaciones ?? []) plantilla.set(limpiar(v.diputado), limpiar(v.grupo));
  const nombres = [...plantilla.keys()].sort((x, y) => x.localeCompare(y, "es"));
  return {
    fecha: dia,
    legislatura,
    sesion: brutos[0]?.informacion?.sesion ?? null,
    diputados: nombres.map((n) => ({ n, g: plantilla.get(n) })),
    votaciones: brutos
      .map((b, i) => {
        const emitidos = new Map((b.votaciones ?? []).map((v) => [limpiar(v.diputado), VOTO[limpiar(v.voto).toLowerCase()] ?? "?"]));
        const t = b.totales ?? {};
        return {
          num: b.informacion.numeroVotacion,
          encabezado: limpiar(b.informacion.titulo),
          titulo: limpiar(b.informacion.textoExpediente),
          subtitulo: limpiar([b.informacion.tituloSubGrupo, b.informacion.textoSubGrupo].filter(Boolean).join(" ")),
          expediente: enlaces[i]?.expediente ?? null,
          totales: {
            presentes: t.presentes ?? 0,
            si: t.afavor ?? 0,
            no: t.enContra ?? 0,
            abst: t.abstenciones ?? 0,
            novotan: t.noVotan ?? 0,
            asentimiento: limpiar(t.asentimiento).startsWith("S"),
          },
          // Un carácter por diputado, en el orden de "diputados": S sí, N no, A abstención, X no vota, . no figura
          votos: emitidos.size ? nombres.map((n) => emitidos.get(n) ?? ".").join("") : "",
          fuente: enlaces[i]?.url ?? null,
        };
      })
      .sort((x, y) => x.num - y.num),
  };
}

function resumenPorGrupo(dia, v) {
  const grupos = {};
  [...v.votos].forEach((c, i) => {
    const g = dia.diputados[i]?.g || "Sin grupo";
    grupos[g] ??= { S: 0, N: 0, A: 0, X: 0 };
    if (grupos[g][c] !== undefined) grupos[g][c]++;
  });
  return grupos;
}

export async function construirIndice(legislatura, raiz = DATOS) {
  const carpeta = path.join(raiz, `congreso/dias/${legislatura}`);
  const ficheros = (await readdir(carpeta)).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  const { readFile } = await import("node:fs/promises");
  const votacionesIndice = [];
  for (const f of ficheros) {
    const dia = JSON.parse(await readFile(path.join(carpeta, f), "utf8"));
    for (const v of dia.votaciones) {
      const t = v.totales;
      votacionesIndice.push({
        id: `${legislatura}-${dia.fecha}-${String(v.num).padStart(3, "0")}`,
        fecha: dia.fecha,
        num: v.num,
        encabezado: v.encabezado,
        titulo: v.titulo,
        subtitulo: v.subtitulo,
        expediente: v.expediente,
        totales: t,
        aprobada: t.asentimiento || t.si > t.no,
        grupos: v.votos ? resumenPorGrupo(dia, v) : null,
      });
    }
  }
  votacionesIndice.sort((a, b) => (a.fecha === b.fecha ? b.num - a.num : b.fecha.localeCompare(a.fecha)));
  const destino = raiz === DATOS ? undefined : raiz;
  const datos = { actualizado: new Date().toISOString(), legislatura, votaciones: votacionesIndice };
  if (destino) {
    const { writeFile, mkdir } = await import("node:fs/promises");
    await mkdir(path.join(destino, "congreso"), { recursive: true });
    await writeFile(path.join(destino, "congreso/votaciones.json"), JSON.stringify(datos));
  } else {
    await guardar("congreso/votaciones.json", datos);
  }
  log(`Congreso: índice con ${votacionesIndice.length} votaciones`);
}

// ---------- Iniciativas y leyes ----------
const lineas = (v) => [...new Set(String(v ?? "").split("\n").map(limpiar).filter(Boolean))];

export async function iniciativas() {
  const html = await descargar(`${WEB}/es/opendata/iniciativas`, { referer: REF });
  const conjuntos = [...new Set([...html.matchAll(/\/webpublica\/opendata\/iniciativas\/([A-Za-z]+)__\d+\.json/g)].map((m) => m[0]))];
  if (!conjuntos.length) throw new Error("No hay conjuntos de iniciativas enlazados");
  const porExpediente = new Map();
  const leyes = [];
  for (const enlace of conjuntos) {
    const filas = await descargarJSON(WEB + enlace, { referer: REF });
    for (const f of filas) {
      if (f.NUMERO_LEY) {
        leyes.push({
          numero: limpiar(f.NUMERO_LEY),
          titulo: limpiar(f.TITULO_LEY),
          tipo: limpiar(f.TIPO),
          fecha: fechaISO(f.FECHA_LEY),
          boletin: limpiar(f.NUMERO_BOLETIN),
          pdf: limpiar(f.PDF),
        });
        continue;
      }
      const expediente = limpiar(f.NUMEXPEDIENTE).split("/").slice(0, 2).join("/");
      if (!expediente) continue;
      const leg = romano(Number(limpiar(f.LEGISLATURA).replace("Leg.", "")) || 0);
      porExpediente.set(expediente, {
        expediente,
        legislatura: leg,
        tipo: limpiar(f.TIPO),
        titulo: limpiar(f.OBJETO),
        autores: lineas(f.AUTOR),
        presentada: fechaISO(f.FECHAPRESENTACION),
        situacion: limpiar(f.SITUACIONACTUAL),
        resultado: limpiar(f.RESULTADOTRAMITACION) || null,
        comision: limpiar(f.COMISIONCOMPETENTE) || null,
        url: `${WEB}/busqueda-de-iniciativas?p_p_id=iniciativas&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&_iniciativas_mode=mostrarDetalle&_iniciativas_legislatura=${leg}&_iniciativas_id=${expediente}`,
      });
    }
  }
  const lista = [...porExpediente.values()].sort((a, b) => (b.presentada ?? "").localeCompare(a.presentada ?? ""));
  await guardar("congreso/iniciativas.json", { actualizado: new Date().toISOString(), iniciativas: lista });
  await guardar("congreso/leyes.json", { actualizado: new Date().toISOString(), leyes: leyes.sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? "")) });
  log(`Congreso: ${lista.length} iniciativas y ${leyes.length} leyes`);
}

export async function todo() {
  for (const [nombre, fn] of [["diputados", diputados], ["votaciones", votaciones], ["iniciativas", iniciativas]]) {
    try {
      await fn();
    } catch (err) {
      log(`Congreso ${nombre}: ERROR ${err.message}`);
      process.exitCode = 1;
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await todo();
void leer;
