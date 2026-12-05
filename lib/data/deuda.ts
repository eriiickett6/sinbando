import type { DeudaCcaa } from "../types";

// Banco de España, nota de prensa del 30 de septiembre de 2026 (segundo trimestre de 2026).
// La nota solo publica el porcentaje de nueve comunidades. El resto se carga desde las series trimestrales.
export const DEUDA_FUENTE = {
  titulo: "Banco de España, deuda de las Administraciones Públicas, segundo trimestre de 2026",
  url: "https://www.bde.es/f/webbe/GAP/Secciones/SalaPrensa/NotasInformativas/26/presbe2026-86.pdf",
  periodo: "segundo trimestre de 2026",
};

export const DEUDA_TOTAL = {
  // Deuda PDE de todas las CCAA en el segundo trimestre de 2026
  ccaaMillones: 355_241,
  ccaaPctPib: 20.4,
  // Deuda de todas las Administraciones Públicas, septiembre de 2026
  aappPctPib: 100.3,
  aappFuente: "https://www.bde.es/f/webbe/GAP/Secciones/SalaPrensa/NotasInformativas/26/presbe2026-106.pdf",
  limiteLegalPct: 13,
};

export const DEUDA_CCAA: DeudaCcaa[] = [
  { ccaa: "Comunitat Valenciana", slug: "comunitat-valenciana", pctPib: 40.0 },
  { ccaa: "Región de Murcia", slug: "region-de-murcia", pctPib: 30.8 },
  { ccaa: "Cataluña", slug: "cataluna", pctPib: 28.1 },
  { ccaa: "Castilla-La Mancha", slug: "castilla-la-mancha", pctPib: 28.1 },
  { ccaa: "Asturias", slug: "asturias", pctPib: 12.5 },
  { ccaa: "Comunidad de Madrid", slug: "comunidad-de-madrid", pctPib: 12.3 },
  { ccaa: "País Vasco", slug: "pais-vasco", pctPib: 11.7 },
  { ccaa: "Canarias", slug: "canarias", pctPib: 10.9 },
  { ccaa: "Navarra", slug: "navarra", pctPib: 8.4 },
];
