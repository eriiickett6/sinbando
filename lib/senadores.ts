import "server-only";
import { leerDatos, senadores as senadoresOficiales } from "@/lib/datos";
import { mesGobierno, ministroSenador } from "@/lib/data/gobierno-central";
import { contenida, normaliza, palabras, type Cargo } from "@/lib/diputados";
import { familiaDe } from "@/lib/familias";
import { SENADO_GASTOS_MADRID, SENADO_GASTOS_RESTO, sueldoMinistro, sueldoSenado } from "@/lib/sueldos";

export interface SenadorXVI {
  slug: string;
  nombre: string;
  conocido?: string;
  provincia: string;
  partido: string;
  candidatura?: string;
  designadoPor?: string;
  grupo?: string;
}

const MESA = { titulo: "El Senado elige presidente a Pedro Rollán (Senado, 23 de diciembre de 2026)", url: "https://www.senado.es/web/actividadparlamentaria/actualidad/noticias/NoticiasDetalle/index.html?id=2026_12_23_SCONSTI" };
const VOX = { titulo: "Vox estrena grupo propio en el Senado (Demócrata, 23 de diciembre de 2026)", url: "https://www.democrata.es/politica/vox-estrena-grupo-propio-en-el-senado-y-elige-a-alba-moreno-como-portavoz/" };
const PSOE = { titulo: "El equipo del PSOE en las Cortes (Demócrata, 22 de diciembre de 2026)", url: "https://www.democrata.es/politica/equipo-psoe-cortes-congreso-senado-quien-es-quien/" };
export const CARGOS_SENADO: Record<string, Cargo> = {
  "pedro-rollan": { titulo: "Presidente del Senado", clave: "presidencia", fuente: MESA },
  "enrique-garcia-maiquez": { titulo: "Vicepresidente primero del Senado", clave: "vicepresidencia", fuente: MESA },
  "maria-jesus-montero": { titulo: "Vicepresidenta segunda del Senado", clave: "vicepresidencia", fuente: MESA },
  "alicia-garcia": { titulo: "Secretaria primera de la Mesa", clave: "secretaria", fuente: MESA },
  "angel-pelayo-gordillo": { titulo: "Secretario segundo de la Mesa", clave: "secretaria", fuente: MESA },
  "carmela-silva": { titulo: "Secretaria tercera de la Mesa", clave: "secretaria", fuente: MESA },
  "antona-luengo": { titulo: "Secretaria cuarta de la Mesa", clave: "secretaria", fuente: MESA },
  "jose-manuel-barreiro": { titulo: "Portavoz interino del PP", clave: "portavoz", previsto: true, fuente: { titulo: "Constitución de las Cortes (The Objective, 23 de diciembre de 2026)", url: "https://theobjective.com/espana/politica/2026-12-23/constitucion-nuevas-cortes-pp-vox/directo/" } },
  "juan-espadas": { titulo: "Portavoz del PSOE", clave: "portavoz", previsto: true, fuente: PSOE },
  "raquel-sanchez-jimenez": { titulo: "Portavoz adjunta del PSOE", clave: "adjunto", previsto: true, fuente: PSOE },
  "alba-moreno": { titulo: "Portavoz de Vox", clave: "portavoz", previsto: true, fuente: VOX },
  "miguel-rovira": { titulo: "Portavoz adjunto de Vox", clave: "adjunto", previsto: true, fuente: VOX },
};
export const FUENTES_ORIGEN = {
  electo: { titulo: "Senadores elegidos el 29N (pactómetro.es, con datos de Interior)", url: "https://pactometro.es/29n/" },
  designado: { titulo: "Senadores designados por los parlamentos autonómicos (Senado)", url: "https://www.senado.es/web/composicionorganizacion/senadores/composicionsenado/consultaprocedenciageografica/designados/index.html" },
  voxEnPP: { titulo: "Los candidatos de Vox en las listas del PP al Senado (Demócrata)", url: "https://www.democrata.es/elecciones-generales-espana/seis-candidatos-vox-independientes-listas-pp-senado-29n/amp/" },
};
const RELEVO: Record<string, { titulo: string; url: string }> = {
  Canarias: { titulo: "El Parlamento canario designa a Torres (Infobae, con EFE)", url: "https://www.infobae.com/espana/agencias/2026/12/21/el-parlamento-canario-designa-a-torres-como-nuevo-senador-autonomico/" },
  Galicia: { titulo: "Galicia designa a Baltar, Balseiro y Lobeira (Demócrata)", url: "https://www.democrata.es/galicia/el-parlamento-de-galicia-designa-senadores-a-baltar-balseiro-y-lobeira-en-votacion-en-urna/" },
  "Comunitat Valenciana": { titulo: "Les Corts designan a Alfred Boix (Demócrata)", url: "https://www.democrata.es/comunitat-valenciana/les-corts-designan-a-alfred-boix-senador-territorial-tras-la-renuncia-de-eva-redondo/" },
  "País Vasco": { titulo: "Jasone Agirre, elegida senadora autonómica (Naiz)", url: "https://www.naiz.eus/info/noticia/20261217/jasone-agirre-de-eh-bildu-elegida-senadora-autonomica-por-el-parlamento-de-gasteiz" },
  Cataluña: { titulo: "Los 24 senadores catalanes (El Liberal)", url: "https://www.elliberal.cat/2026/12/18/quienes-son-y-a-que-partido-pertenecen-los-24-senadores-catalanes/" },
};
export function fuentesDe(s: SenadorXVI) {
  if (s.designadoPor) return [FUENTES_ORIGEN.designado, ...(RELEVO[s.provincia] ? [RELEVO[s.provincia]] : [])];
  return [FUENTES_ORIGEN.electo, ...(s.partido === "Vox" ? [FUENTES_ORIGEN.voxEnPP] : [])];
}

let cache: { clave: string; lista: SenadorXVI[]; total: number; revisado: string; oficial: boolean } | undefined;

/** Lista revisada a mano hasta que la importación nocturna traiga la composición oficial de la XVI. */
export function senadoXVI() {
  const base = leerDatos<{ revisado: string; total: number; senadores: SenadorXVI[] }>("senado/senadores-xvi.json")!.datos;
  const vivo = senadoresOficiales();
  const activos = vivo && vivo.legislatura >= 16 ? vivo.senadores.filter((s) => !s.baja) : [];
  const oficial = activos.length >= 250;
  const clave = oficial ? vivo!.actualizado : base.revisado;
  if (cache?.clave === clave) return cache;
  let lista = base.senadores;
  if (oficial) {
    const libres = new Set(base.senadores);
    lista = activos.map((o) => {
      const po = palabras(o.nombre);
      const mio = [...libres].find((s) => {
        const largo = palabras(s.nombre);
        return (contenida(po, largo) || contenida(largo, po)) && Math.min(po.size, largo.size) >= 2;
      });
      if (mio) {
        libres.delete(mio);
        return { ...mio, grupo: o.grupo || undefined };
      }
      const f = familiaDe(o.grupo || o.grupoSiglas);
      return { slug: normaliza(o.nombre).replace(/ /g, "-"), nombre: o.nombre, provincia: o.lugar || "Sin dato", partido: f.nombre, grupo: o.grupo || undefined, ...(/design/i.test(o.procedencia) ? { designadoPor: `Parlamento autonómico (${o.lugar})` } : {}) };
    });
  }
  cache = { clave, lista, total: oficial ? lista.length : base.total, revisado: oficial ? vivo!.actualizado.slice(0, 10) : base.revisado, oficial };
  return cache;
}

export const senador = (slug: string) => senadoXVI().lista.find((s) => s.slug === slug);
export const porMadrid = (s: SenadorXVI) => /^(Comunidad de )?Madrid$/.test(s.provincia);
export function sueldoSenador(s: SenadorXVI) {
  const g = ministroSenador(s.slug);
  return g ? sueldoMinistro(mesGobierno(g.rango), porMadrid(s) ? SENADO_GASTOS_MADRID : SENADO_GASTOS_RESTO) : sueldoSenado(porMadrid(s), CARGOS_SENADO[s.slug]?.clave);
}
export const cargoSenador = (s: SenadorXVI) => { const g = ministroSenador(s.slug); return g ? `${g.cargo}, en funciones` : CARGOS_SENADO[s.slug]?.titulo; };
