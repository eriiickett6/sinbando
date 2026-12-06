// Quién gobierna en el Estado y en las comunidades. Datos revisados a mano.
// Los ayuntamientos y las votaciones se cargan solos (scripts/importar).

export const GOBIERNO_CENTRAL = {
  presidente: "Pedro Sánchez",
  familia: "psoe",
  formula: "Gobierno de coalición PSOE y Sumar, en funciones desde las elecciones generales del 29 de noviembre de 2026.",
  siguiente:
    "Las nuevas Cortes se constituyen el 23 de diciembre de 2026. Después, el rey abre la ronda de consultas y propone un candidato a la investidura. El PP ganó las elecciones y Alberto Núñez Feijóo es el candidato con más apoyos posibles.",
  fuentes: [
    { titulo: "Cuándo dejará Sánchez La Moncloa (Moncloa.com)", url: "https://www.moncloa.com/2026/12/02/sanchez-moncloa-gobierno-3478196/" },
    { titulo: "Cuándo se forma el nuevo Gobierno (Artículo 14)", url: "https://www.articulo14.es/politica/elecciones-generales/cuando-se-forma-el-nuevo-gobierno-tras-las-elecciones-generales-20261130.html" },
  ],
  revisado: "2026-12-06",
};

export const PROXIMAS_CITAS = [
  { fecha: "2026-12-23", texto: "Se constituyen el nuevo Congreso y el nuevo Senado: eligen a sus presidentes y Mesas." },
  { fecha: "2026-12-30", texto: "Fecha prevista para que el rey empiece la ronda de consultas con los partidos." },
  { fecha: "2027-01", texto: "Debate y votación de investidura, previstos para enero. Sin fecha oficial todavía." },
  { fecha: "2027-05-23", texto: "Elecciones municipales y autonómicas en la mayoría de comunidades." },
];

export interface GobiernoAutonomico {
  slug: string;
  nombre: string;
  presidente: string;
  familia: string;
  siglas: string;
  desde: number;
  formula: string;
  elecciones: string;
}

export const AUTONOMIAS: GobiernoAutonomico[] = [
  { slug: "andalucia", nombre: "Andalucía", presidente: "Juan Manuel Moreno Bonilla", familia: "pp", siglas: "PP", desde: 2019, formula: "Coalición PP-Vox tras las elecciones de mayo de 2026", elecciones: "Sin fecha" },
  { slug: "aragon", nombre: "Aragón", presidente: "Jorge Azcón Navarro", familia: "pp", siglas: "PP", desde: 2023, formula: "Coalición PP-Vox tras las elecciones de febrero de 2026", elecciones: "Sin fecha" },
  { slug: "asturias", nombre: "Asturias", presidente: "Adrián Barbón Rodríguez", familia: "psoe", siglas: "PSOE", desde: 2019, formula: "Coalición PSOE con IU-Convocatoria por Asturies", elecciones: "23 de mayo de 2027" },
  { slug: "baleares", nombre: "Illes Balears", presidente: "Marga Prohens Rigo", familia: "pp", siglas: "PP", desde: 2023, formula: "Gobierno en minoría con apoyos puntuales de Vox", elecciones: "23 de mayo de 2027" },
  { slug: "canarias", nombre: "Canarias", presidente: "Fernando Clavijo Batlle", familia: "cc", siglas: "CC", desde: 2023, formula: "Coalición CC-PP", elecciones: "23 de mayo de 2027" },
  { slug: "cantabria", nombre: "Cantabria", presidente: "María José Sáenz de Buruaga", familia: "pp", siglas: "PP", desde: 2023, formula: "Gobierno en minoría", elecciones: "23 de mayo de 2027" },
  { slug: "castilla-la-mancha", nombre: "Castilla-La Mancha", presidente: "Emiliano García-Page", familia: "psoe", siglas: "PSOE", desde: 2015, formula: "Mayoría absoluta", elecciones: "23 de mayo de 2027" },
  { slug: "castilla-y-leon", nombre: "Castilla y León", presidente: "Alfonso Fernández Mañueco", familia: "pp", siglas: "PP", desde: 2019, formula: "Coalición PP-Vox tras las elecciones de marzo de 2026", elecciones: "Sin fecha" },
  { slug: "cataluna", nombre: "Cataluña", presidente: "Salvador Illa Roca", familia: "psoe", siglas: "PSC", desde: 2024, formula: "Gobierno en minoría, investido con los votos de ERC y Comuns", elecciones: "Sin fecha" },
  { slug: "comunidad-valenciana", nombre: "Comunitat Valenciana", presidente: "Juan Francisco Pérez Llorca", familia: "pp", siglas: "PP", desde: 2025, formula: "Gobierno en minoría con apoyo externo de Vox", elecciones: "23 de mayo de 2027" },
  { slug: "extremadura", nombre: "Extremadura", presidente: "María Guardiola Martín", familia: "pp", siglas: "PP", desde: 2023, formula: "Coalición PP-Vox tras las elecciones de diciembre de 2025", elecciones: "Sin fecha" },
  { slug: "galicia", nombre: "Galicia", presidente: "Alfonso Rueda Valenzuela", familia: "pp", siglas: "PP", desde: 2022, formula: "Mayoría absoluta", elecciones: "Sin fecha" },
  { slug: "la-rioja", nombre: "La Rioja", presidente: "Gonzalo Capellán de Miguel", familia: "pp", siglas: "PP", desde: 2023, formula: "Mayoría absoluta", elecciones: "23 de mayo de 2027" },
  { slug: "madrid", nombre: "Comunidad de Madrid", presidente: "Isabel Díaz Ayuso", familia: "pp", siglas: "PP", desde: 2019, formula: "Mayoría absoluta", elecciones: "23 de mayo de 2027" },
  { slug: "murcia", nombre: "Región de Murcia", presidente: "Fernando López Miras", familia: "pp", siglas: "PP", desde: 2017, formula: "Gobierno en minoría desde la salida de Vox del Gobierno en 2024", elecciones: "23 de mayo de 2027" },
  { slug: "navarra", nombre: "Navarra", presidente: "María Chivite Navascués", familia: "psoe", siglas: "PSN", desde: 2019, formula: "Coalición PSN, Geroa Bai y Contigo Navarra", elecciones: "23 de mayo de 2027" },
  { slug: "pais-vasco", nombre: "País Vasco", presidente: "Imanol Pradales Gil", familia: "pnv", siglas: "PNV", desde: 2024, formula: "Coalición PNV y PSE-EE", elecciones: "Sin fecha" },
  { slug: "ceuta", nombre: "Ceuta", presidente: "Juan Jesús Vivas Lara", familia: "pp", siglas: "PP", desde: 2001, formula: "Gobierno en minoría", elecciones: "23 de mayo de 2027" },
  { slug: "melilla", nombre: "Melilla", presidente: "Juan José Imbroda Ortiz", familia: "pp", siglas: "PP", desde: 2023, formula: "Mayoría absoluta", elecciones: "23 de mayo de 2027" },
];

export const AUTONOMIAS_FUENTE = {
  titulo: "Qué partido gobierna en cada comunidad autónoma (Política Electoral)",
  url: "https://www.politicaelectoral.com/es/espana/gobiernos-autonomicos",
  revisado: "2026-12-06",
};

// Capitales de provincia, para destacarlas en el listado de ayuntamientos.
// Se comparan sin acentos y aceptando el nombre en cualquiera de las lenguas oficiales.
export const CAPITALES = [
  "A Coruña", "Albacete", "Alicante/Alacant", "Almería", "Ávila", "Badajoz", "Barcelona", "Bilbao", "Burgos", "Cáceres",
  "Cádiz", "Castellón de la Plana/Castelló de la Plana", "Ciudad Real", "Córdoba", "Cuenca", "Donostia/San Sebastián", "Girona",
  "Granada", "Guadalajara", "Huelva", "Huesca", "Jaén", "León", "Lleida", "Logroño", "Lugo", "Madrid", "Málaga", "Murcia",
  "Ourense", "Oviedo", "Palencia", "Palma", "Las Palmas de Gran Canaria", "Pamplona/Iruña", "Pontevedra", "Salamanca",
  "Santa Cruz de Tenerife", "Santander", "Segovia", "Sevilla", "Soria", "Tarragona", "Teruel", "Toledo", "Valencia/València",
  "Valladolid", "Vitoria-Gasteiz", "Zamora", "Zaragoza", "Ceuta", "Melilla",
];
