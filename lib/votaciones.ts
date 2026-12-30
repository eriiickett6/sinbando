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
  // Muchas proposiciones citan un «real decreto legislativo» en el título: solo cuenta la votación del propio decreto ley
  if (/real(es)? decretos?[- ]?ley/.test(t) && !/proposicion|mocion|proyecto de ley (organica )?(de|por|para)/.test(norma(v.titulo || v.encabezado))) return "decretos";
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

/** Votación con interés propio (una ley o un decreto enteros). Las enmiendas sueltas, mociones y trámites no se ofrecen a los buscadores: son miles y casi iguales. */
export function paraBuscadores(v: VotacionResumen) {
  const t = tipoDe(v);
  if (t !== "leyes" && t !== "decretos") return false;
  if (v.subtitulo && !/votacion de conjunto/.test(norma(v.subtitulo))) return false;
  return !/suplicatorio|avocacion|subcomision|comision del estatuto|urgencia del real decreto|tramitacion directa|prorroga|enmienda a la totalidad|votacion conjunta|^dictamenes de la comision de asuntos exteriores|convenio|protocolo|^acuerdo |comision mixta|tratado/.test(norma(`${v.encabezado} ${v.titulo}`));
}

const GRUPO_CORTO: [RegExp, string][] = [
  [/^Popular en el Congreso/, "PP"], [/^Socialista/, "PSOE"], [/^VOX/, "Vox"], [/^Plurinacional SUMAR/, "Sumar"], [/^Republicano/, "ERC"],
  [/^Junts per Catalunya/, "Junts"], [/^Euskal Herria Bildu/, "EH Bildu"], [/^Vasco \(EAJ-PNV\)/, "PNV"], [/^Mixto(?: \([^)]*\))?/, "Grupo Mixto"],
];

/** Nombre corto y legible para el título de la página: «Ley del PP contra la ocupación ilegal». */
export function nombreCorto(v: VotacionResumen, max = 54) {
  let t = (v.titulo || v.encabezado).replace(/\.$/, "").replace(/^Votación (del dictamen|de conjunto) (del|de la) /i, "").replace(/^Votación de la enmienda a la totalidad.*? al /, "Devolver el ");
  const m = t.match(/^Proposición de Ley (?:Orgánica )?del Grupo Parlamentario (.*)$/);
  if (m) {
    for (const [r, corto] of GRUPO_CORTO) {
      if (r.test(m[1])) {
        t = `Ley de ${corto} `.replace("de PP", "del PP").replace("de PSOE", "del PSOE").replace("de PNV", "del PNV").replace("de Grupo", "del Grupo") + m[1].replace(r, "").replace(/^[,\s]*(Orgánica,? )?/, "");
        break;
      }
    }
  }
  t = t
    .replace(/(?:para la|relativa a la|sobre la) (?:modificación|reforma) (?=de)/, "de reforma ")
    // Fuera fechas, números de otras leyes y fórmulas: lo que se busca es el tema
    .replace(/(Ley|Decreto Legislativo|Código)( Orgánica)? \d+\/\d{4}, de \d+ de [a-z]+(?: de \d{4})?,? /g, "$1$2 ")
    .replace(/(\d+\/\d{4}), de \d+ de [a-z]+,/, "$1")
    .replace(/,? por (?:el|la) que se (?:adoptan|aprueban|establecen|regulan|declaran|dictan|toman)(?: determinadas| diversas| otras)?(?: medidas)?(?: urgentes| extraordinarias| complementarias)*(?: (?:en materia de|en el ámbito de|para|de|en|como))? /, ": ")
    .replace(/,? de (?:adopción de )?medidas(?: urgentes| extraordinarias| complementarias)*(?: (?:en materia de|en el ámbito de|para|de|en))? /, ": ")
    .replace(/de modificación (?=de)/, "de reforma ").replace(/relativa a la reforma/, "de reforma").replace(/,? por (la|el) que se modifican? /, " de reforma de ").replace(/de reforma de (la|el|los|las) (Texto Refundido de la )?Ley(?: Orgánica)? (de|del|reguladora) /, "sobre $3 ").replace(/sobre del /, "sobre el ").replace(/sobre de (la |los |las )?/, "sobre $1").replace(/: (para|de|en|contra) /, ": ").replace(/\(Orgánica\)/, "").replace(/ de reforma de la Ley Orgánica: /, " sobre ").replace(/\bde el\b/g, "del").replace(/sobre reguladora/, "sobre la ley reguladora").replace(/^Proyecto de Ley Orgánica/, "Ley Orgánica").replace(/^Proyecto de Ley/, "Ley").replace(/^Proposición de Ley Orgánica/, "Ley Orgánica").replace(/^Proposición de Ley/, "Ley").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:]+(de|del|la|el|los|las|en|y|por|que|se|para|a|al|con|sobre)*$/i, "").replace(/(\s(de|del|la|el|los|las|en|y|por|que|se|para|a|al|con|sobre|lo|como|una|un))+$/i, "").replace(/[\s,;:]+$/, "") + "…";
}
