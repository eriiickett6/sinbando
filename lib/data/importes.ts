// Dinero fijado por los tribunales en cada caso. Solo cifras que aparecen en una sentencia o en la nota oficial
// de un tribunal (desviado, malversado, defraudado, cobrado en comisiones o que el partido tuvo que devolver).
// No se suman multas ni cifras de investigaciones abiertas: mientras no hay sentencia, rige la presunción de inocencia.

export type Firmeza = "firme" | "no_firme";

export interface Importe {
  slug: string; // caso
  euros: number;
  concepto: string;
  firmeza: Firmeza;
  // Reparto entre partidos cuando el caso afecta a varios (por defecto, todo al primero del caso).
  porPartido?: Record<string, number>;
  aproximado?: boolean; // la fuente da "más de" o una cifra redondeada
}

export const IMPORTES: Importe[] = [
  { slug: "gurtel-epoca-1", euros: 245_492, concepto: "Lo que el PP tuvo que devolver como partícipe a título lucrativo", firmeza: "firme" },
  { slug: "papeles-barcenas-genova", euros: 1_072_000, concepto: "Pagado en dinero negro por la reforma de la sede", firmeza: "firme" },
  { slug: "tarjetas-black", euros: 12_000_000, concepto: "Responsabilidad civil por lo gastado con las tarjetas", firmeza: "firme", aproximado: true },
  { slug: "fabra-castellon", euros: 693_074, concepto: "Defraudado a Hacienda", firmeza: "firme" },
  { slug: "cooperacion-blasco", euros: 1_600_000, concepto: "Ayudas a Nicaragua desviadas casi por completo", firmeza: "firme", aproximado: true },
  { slug: "emarsa", euros: 23_500_000, concepto: "Desviado de la depuradora", firmeza: "firme" },
  { slug: "mascarillas-koldo", euros: 474_248, concepto: "Beneficio por cohecho (430.298 €) e indemnizaciones a Ineco y Tragsatec", firmeza: "firme" },
  { slug: "invercaria", euros: 100_000, concepto: "Préstamo arbitrario con dinero público (primera condena firme)", firmeza: "firme" },
  { slug: "palau-musica", euros: 6_600_000, concepto: "Comisiones que Convergència tuvo que devolver (comiso)", firmeza: "firme", aproximado: true },
  { slug: "pretoria", euros: 9_570_000, concepto: "Comisos por comisiones urbanísticas", firmeza: "firme", porPartido: { psoe: 1_140_000, cdc: 8_430_000 }, aproximado: true },
  { slug: "pallerols", euros: 388_000, concepto: "Devuelto por Unió a la Generalitat", firmeza: "firme" },
  { slug: "las-teresitas", euros: 61_000_000, concepto: "Indemnización al Ayuntamiento de Santa Cruz por la compra de la playa", firmeza: "firme", aproximado: true },
  // No firmes o en revisión: se muestran aparte y no entran en el total.
  { slug: "ere-andalucia", euros: 679_000_000, concepto: "Malversación según la sentencia de 2019, anulada en parte por el Constitucional", firmeza: "no_firme", aproximado: true },
  { slug: "faffe", euros: 32_566, concepto: "Pagado con tarjetas de la fundación en prostíbulos", firmeza: "no_firme" },
];

export const METODO_IMPORTES = [
  "Solo se cuentan cifras escritas en una sentencia o en la nota oficial de un tribunal.",
  "Solo suma el total lo que tiene sentencia firme. Lo no firme aparece aparte.",
  "No se suman multas ni sanciones: no son dinero que se perdiera, son castigos.",
  "Un caso se atribuye a un partido porque los condenados eran cargos o dirigentes suyos. Salvo donde se dice expresamente (Gürtel, Palau, Pallerols), el partido como tal no fue condenado.",
  "Muchos casos no tienen una cifra clara en la sentencia y no se suman. Por eso el total es un mínimo, no el total real de la corrupción.",
  "Los totales dependen de los casos documentados aquí. No son una clasificación de qué partido es más corrupto.",
];
