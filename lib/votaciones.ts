import type { VotacionResumen } from "./datos";

const norma = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const TIPOS = [
  { id: "leyes", etiqueta: "Leyes" },
  { id: "decretos", etiqueta: "Decretos ley" },
  { id: "pnl", etiqueta: "Proposiciones y mociones" },
  { id: "otras", etiqueta: "Otras" },
] as const;
export type TipoVotacion = (typeof TIPOS)[number]["id"];

export function tipoDe(v: VotacionResumen): TipoVotacion {
  const t = norma(`${v.encabezado} ${v.titulo}`);
  if (/real(es)? decreto/.test(t)) return "decretos";
  if (/no de ley|mocion/.test(t)) return "pnl";
  if (/proyecto de ley|proposicion de ley|ley organica|enmiendas del senado|dictamen|totalidad|reforma del estatuto/.test(t)) return "leyes";
  return "otras";
}

export function resultadoDe(v: VotacionResumen) {
  const t = norma(`${v.titulo} ${v.subtitulo}`);
  if (tipoDe(v) === "decretos" && !/tramitacion|enmienda/.test(t)) return v.aprobada ? "Convalidado" : "Derogado";
  if (v.totales.asentimiento) return "Aprobada por asentimiento";
  return v.aprobada ? "Aprobada" : "Rechazada";
}

export function coincide(v: VotacionResumen, q: string) {
  const n = norma(q.trim());
  if (!n) return true;
  return norma(`${v.titulo} ${v.subtitulo} ${v.encabezado} ${v.expediente ?? ""}`).includes(n);
}

export function posicion(g: { S: number; N: number; A: number; X: number }) {
  const max = Math.max(g.S, g.N, g.A);
  if (max === 0) return "No votó";
  const empates = [g.S, g.N, g.A].filter((x) => x === max).length;
  if (empates > 1) return "Dividido";
  return g.S === max ? "A favor" : g.N === max ? "En contra" : "Abstención";
}
