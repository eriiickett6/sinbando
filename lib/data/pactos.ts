export interface HitoPacto {
  fecha: string;
  titulo: string;
  texto: string;
  partidos: string[];
  fuente?: { titulo: string; url: string };
}

export const PACTOS: HitoPacto[] = [
  {
    fecha: "2026-11-29",
    titulo: "Elecciones generales anticipadas",
    texto:
      "El PP gana con 132 escaños, más 2 de UPN en coalición. Junto a los 52 de Vox suman mayoría absoluta. El PSOE baja a 116. El acuerdo de gobierno está pendiente.",
    partidos: ["PP", "Vox", "UPN", "PSOE"],
    fuente: { titulo: "Resultados del 29-N (Diari Més)", url: "https://www.diarimes.com/es/actualidad/espana/261129/pp-gana-elecciones-generales-suma-mayoria-absoluta-vox_244990.html" },
  },
  {
    fecha: "2024-06-11",
    titulo: "Se publica la Ley de Amnistía",
    texto: "El BOE publica la Ley Orgánica 1/2024, parte del acuerdo de investidura del PSOE con Junts y ERC.",
    partidos: ["PSOE", "Junts", "ERC"],
    fuente: { titulo: "Ley Orgánica 1/2024, de amnistía (BOE)", url: "https://www.boe.es/boe/dias/2024/06/11/pdfs/BOE-A-2024-11776.pdf" },
  },
  {
    fecha: "2023-11-16",
    titulo: "Pedro Sánchez, investido presidente",
    texto:
      "Logra 179 votos a favor con PSOE, Sumar, ERC, Junts, EH Bildu, PNV, BNG y Coalición Canaria. Gobierno de coalición PSOE y Sumar.",
    partidos: ["PSOE", "Sumar", "ERC", "Junts", "EH Bildu", "PNV", "BNG", "CC"],
  },
  {
    fecha: "2023-11-09",
    titulo: "Acuerdo PSOE y Junts",
    texto: "El PSOE y Junts firman el acuerdo que incluye la amnistía a cambio del apoyo a la investidura.",
    partidos: ["PSOE", "Junts"],
  },
  {
    fecha: "2023-09-29",
    titulo: "Investidura fallida de Alberto Núñez Feijóo",
    texto: "Obtiene 172 votos (PP, Vox, UPN y Coalición Canaria), cuatro menos de los necesarios.",
    partidos: ["PP", "Vox", "UPN", "CC"],
  },
  {
    fecha: "2023-07-23",
    titulo: "Elecciones generales",
    texto: "El PP es la fuerza más votada con 137 escaños, pero ningún bloque llega a la mayoría absoluta de 176.",
    partidos: ["PP", "PSOE", "Vox", "Sumar"],
  },
];

// Escrutinio provisional del 29 de noviembre de 2026
export const CONGRESO_2026 = {
  fuente: {
    titulo: "Resultados de las elecciones generales de 2026 (Mallorca Global Mag, escrutinio provisional)",
    url: "https://mallorcaglobalmag.es/?p=159880",
  },
  mayoria: 176,
  grupos: [
    { siglas: "PP", escanos: 132, color: "#1f5fbf" },
    { siglas: "UPN-PP", escanos: 2, color: "#5b8fd9" },
    { siglas: "Vox", escanos: 52, color: "#4c9a2a" },
    { siglas: "PNV", escanos: 3, color: "#2f7d5b" },
    { siglas: "CC", escanos: 2, color: "#e2b100" },
    { siglas: "BNG", escanos: 3, color: "#6aa7d8" },
    { siglas: "Resto", escanos: 40, color: "#9aa3ae" },
    { siglas: "PSOE", escanos: 116, color: "#d2232a" },
  ],
};
