export interface HitoPacto {
  fecha: string;
  titulo: string;
  texto: string;
  partidos: string[];
  fuente?: { titulo: string; url: string };
}

export const PACTOS: HitoPacto[] = [
  {
    fecha: "2026-12-07",
    titulo: "Primer acuerdo público entre PP y Vox",
    texto:
      "Los dos partidos anuncian que recurrirán el resultado de Melilla ante la Junta Electoral Central y que promoverán en el Congreso una comisión de investigación sobre las garantías del sistema electoral.",
    partidos: ["PP", "Vox"],
    fuente: { titulo: "El PP y Vox pactan investigar las garantías del sistema electoral (Diari de Tarragona)", url: "https://www.diaridetarragona.com/espana/277616/pp-vox-pactan-investigar-garantias-sistema-electoral-congreso.html" },
  },
  {
    fecha: "2026-12-02",
    titulo: "Feijóo y Abascal abren la negociación",
    texto:
      "Primera reunión en un hotel de Madrid. Acuerdan negociar con discreción: primero el programa y después si Vox entra en el Gobierno. Más detalles en la página de la negociación.",
    partidos: ["PP", "Vox"],
    fuente: { titulo: "El PP y Vox abren las negociaciones para formar Gobierno (France 24)", url: "https://www.france24.com/es/europa/20261203-el-pp-y-vox-abren-las-negociaciones-para-formar-gobierno-en-espa%C3%B1a-tras-su-mayor%C3%ADa-parlamentaria" },
  },
  {
    fecha: "2026-11-29",
    titulo: "Elecciones generales anticipadas",
    texto:
      "El PP gana con 132 escaños, más 2 de UPN en coalición. Junto a los 52 de Vox suman mayoría absoluta. El PSOE queda en 117 tras contar el voto exterior. Al día siguiente, Pedro Sánchez dimite como secretario general del PSOE.",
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

// Escrutinio tras contar el voto exterior (CERA). Falta la proclamación oficial de electos.
export const CONGRESO_2026 = {
  fuente: {
    titulo: "El nuevo resultado del 29N tras el voto CERA (Demócrata, 5 de diciembre de 2026)",
    url: "https://www.democrata.es/elecciones-generales-espana/nuevo-resultado-elecciones-29n-voto-cera/",
  },
  estado: "Recuento con el voto exterior. Un escaño de A Coruña pasó del BNG al PSOE.",
  mayoria: 176,
  grupos: [
    { siglas: "PSOE", escanos: 117, color: "#d2232a" },
    { siglas: "Frente Amplio", escanos: 10, color: "#c2185b" },
    { siglas: "ERC", escanos: 11, color: "#f2a900" },
    { siglas: "EH Bildu", escanos: 7, color: "#7cb342" },
    { siglas: "Junts", escanos: 5, color: "#00a3a1" },
    { siglas: "Adelante Andalucía", escanos: 4, color: "#2e7d32" },
    { siglas: "Compromís", escanos: 3, color: "#ef6c00" },
    { siglas: "BNG", escanos: 2, color: "#6aa7d8" },
    { siglas: "PNV", escanos: 3, color: "#2f7d5b" },
    { siglas: "CC", escanos: 2, color: "#e2b100" },
    { siglas: "UPN-PP", escanos: 2, color: "#5b8fd9" },
    { siglas: "PP", escanos: 132, color: "#1f5fbf" },
    { siglas: "Vox", escanos: 52, color: "#4c9a2a" },
  ],
};
