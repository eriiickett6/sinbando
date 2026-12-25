// Retribuciones de los diputados en 2026. Todas las cifras son brutas y al mes.
export const FUENTES_SUELDO = [
  { titulo: "Régimen económico de los diputados (Congreso)", url: "https://www.congreso.es/es/cem/regecodip" },
  { titulo: "Complementos por cargo en 2026 (El Debate, 30 de noviembre de 2026)", url: "https://www.eldebate.com/espana/20261130/cuanto-cobraran-nuevos-diputados-elecciones-generales-29-noviembre-cns_482986.html" },
  { titulo: "Cuánto cobra cada diputado (Artículo 14, 23 de diciembre de 2026)", url: "https://www.articulo14.es/espana-por-la-igualdad/cuanto-cobra-cada-diputado-congreso-20261223.html" },
];

export const BASE = 3366.99;
export const GASTOS_MADRID = 1032.38;
export const GASTOS_RESTO = 2162.85;

export type ClaveCargo =
  | "presidencia" | "vicepresidencia" | "secretaria" | "portavoz" | "adjunto"
  | "presidente-comision" | "vice-comision" | "secretario-comision";

export const COMPLEMENTOS: Record<ClaveCargo, { nombre: string; partes: [string, number][] }> = {
  presidencia: { nombre: "Presidencia del Congreso", partes: [["Complemento de Mesa", 3683.74], ["Gastos de representación", 4000.26], ["Gastos de libre disposición", 3279.85]] },
  vicepresidencia: { nombre: "Vicepresidencia de la Mesa", partes: [["Complemento de Mesa", 1449.9], ["Gastos de representación", 1211.65], ["Gastos de libre disposición", 847.57]] },
  secretaria: { nombre: "Secretaría de la Mesa", partes: [["Complemento de Mesa", 1132.08], ["Gastos de representación", 981.04], ["Gastos de libre disposición", 811.91]] },
  portavoz: { nombre: "Portavoz de un grupo", partes: [["Gastos de representación", 2087.08], ["Gastos de libre disposición", 1110.33]] },
  adjunto: { nombre: "Portavoz adjunto de un grupo", partes: [["Gastos de representación", 1704.48], ["Gastos de libre disposición", 792.57]] },
  "presidente-comision": { nombre: "Presidencia de una comisión", partes: [["Gastos de representación", 1712.5]] },
  "vice-comision": { nombre: "Vicepresidencia o portavocía en una comisión", partes: [["Gastos de representación", 1252.04]] },
  "secretario-comision": { nombre: "Secretaría o portavocía adjunta en una comisión", partes: [["Gastos de representación", 834.71]] },
};

// Suma en céntimos para no arrastrar errores de coma flotante
const suma = (ns: number[]) => ns.reduce((s, n) => s + Math.round(n * 100), 0) / 100;
export const complemento = (c: ClaveCargo) => suma(COMPLEMENTOS[c].partes.map(([, n]) => n));
export const gastosDe = (provincia: string) => (provincia === "Madrid" ? GASTOS_MADRID : GASTOS_RESTO);

// Senado: todo en 14 pagas, también la indemnización por gastos.
export const FUENTES_SENADO = [{ titulo: "Régimen económico de los senadores (Senado)", url: "https://www.senado.es/web/composicionorganizacion/senadores/regimeneconomico/index.html" }];
export const SENADO_BASE = 3417.54;
export const SENADO_GASTOS_MADRID = 1046.08;
export const SENADO_GASTOS_RESTO = 2193.5;
export const COMPLEMENTOS_SENADO: Record<ClaveCargo, { nombre: string; partes: [string, number][] }> = {
  presidencia: { nombre: "Presidencia del Senado", partes: [["Asignación del cargo", 3738.69], ["Complemento", 5457.72]] },
  vicepresidencia: { nombre: "Vicepresidencia del Senado", partes: [["Asignación del cargo", 1471.72], ["Complemento", 3335.16]] },
  secretaria: { nombre: "Secretaría del Senado", partes: [["Asignación del cargo", 1149.12], ["Complemento", 3064.88]] },
  portavoz: { nombre: "Portavoz de un grupo", partes: [["Complemento de portavoz", 3245.51]] },
  adjunto: { nombre: "Portavoz adjunto de un grupo", partes: [["Complemento de portavoz adjunto", 2534.75]] },
  "presidente-comision": { nombre: "Presidencia de una comisión", partes: [["Complemento", 1738.36]] },
  "vice-comision": { nombre: "Vicepresidencia o portavocía en una comisión", partes: [["Complemento", 1270.96]] },
  "secretario-comision": { nombre: "Secretaría o portavocía adjunta en una comisión", partes: [["Complemento", 847.3]] },
};
export function sueldoSenado(porMadrid: boolean, cargo?: ClaveCargo) {
  const partes: ParteSueldo[] = [
    { nombre: "Asignación constitucional (igual para todos)", importe: SENADO_BASE },
    ...(cargo ? COMPLEMENTOS_SENADO[cargo].partes.map(([nombre, importe]) => ({ nombre, importe })) : []),
    { nombre: porMadrid ? "Indemnización por gastos (por Madrid)" : "Indemnización por gastos (de fuera de Madrid)", importe: porMadrid ? SENADO_GASTOS_MADRID : SENADO_GASTOS_RESTO, exento: true },
  ];
  return { partes, total: suma(partes.map((p) => p.importe)) };
}
/** Un miembro del Gobierno con escaño cobra el sueldo del Gobierno, no la asignación de la Cámara, y puede cobrar los gastos. */
export function sueldoMinistro(mes: number, gastos: number) {
  const partes: ParteSueldo[] = [{ nombre: "Sueldo del Gobierno (12 pagas)", importe: mes }, { nombre: "Indemnización por gastos de la Cámara, si no renuncia a ella", importe: gastos, exento: true }];
  return { partes, total: suma([mes, gastos]) };
}

export interface ParteSueldo { nombre: string; importe: number; exento?: boolean }
export function sueldoMensual(provincia: string, cargo?: ClaveCargo) {
  const partes: ParteSueldo[] = [
    { nombre: "Asignación constitucional (igual para los 350)", importe: BASE },
    ...(cargo ? COMPLEMENTOS[cargo].partes.map(([nombre, importe]) => ({ nombre, importe })) : []),
    { nombre: provincia === "Madrid" ? "Indemnización por gastos (elegido por Madrid)" : "Indemnización por gastos (elegido fuera de Madrid)", importe: gastosDe(provincia), exento: true },
  ];
  return { partes, total: suma(partes.map((p) => p.importe)) };
}
/** Sin contar complementos: asignación en 14 pagas e indemnización en 12, como lo calcula Artículo 14. */
export const anualSinCargo = (provincia: string) => suma([BASE * 14, gastosDe(provincia) * 12]);

const F = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" as never });
const F0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" as never });
export const euros = (n: number) => `${F.format(n)}\u00a0€`;
export const eurosRedondos = (n: number) => `${F0.format(Math.round(n / 100) * 100)}\u00a0€`;
