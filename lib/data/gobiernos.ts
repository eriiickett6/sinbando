// Quién gobierna en el Estado y en las comunidades. Datos revisados a mano.
// Los ayuntamientos y las votaciones se cargan solos (scripts/importar).

export const GOBIERNO_CENTRAL = {
  presidente: "Pedro Sánchez",
  familia: "psoe",
  formula: "Gobierno de coalición PSOE y Sumar, en funciones desde las elecciones generales del 29 de noviembre de 2026. Sánchez dimitió como líder del PSOE el 30 de noviembre; una gestora presidida por Francina Armengol dirige el partido.",
  siguiente:
    "El rey propuso el 29 de diciembre de 2026 a Alberto Núñez Feijóo como candidato a presidente. El debate de investidura es el 12 y el 13 de enero de 2027. PP, UPN y Vox suman 186 votos. No se sabe todavía si Vox entrará en el Gobierno.",
  fuentes: [
    { titulo: "Investidura el 12 y 13 de enero (Demócrata)", url: "https://www.democrata.es/politica/ampliacion-alvarez-de-toledo-fija-para-el-12-y-13-de-enero-la-investidura-de-feijoo-en-el-congreso/" },
    { titulo: "El rey propone a Feijóo (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/29/el-rey-propone-a-feijoo-que-se-someta-al-debate-de-investidura-para-ser-designado-presidente-del-gobierno/" },
    { titulo: "PP y Vox alargan los plazos (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/26/pp-y-vox-alargan-los-plazos-para-su-pacto-programatico-mientras-abascal-mantiene-la-incognita-de-si-gobernara-con-feijoo/" },
    { titulo: "Cuándo dejará Sánchez La Moncloa (Moncloa.com)", url: "https://www.moncloa.com/2026/12/02/sanchez-moncloa-gobierno-3478196/" },
    { titulo: "Cuándo se forma el nuevo Gobierno (Artículo 14)", url: "https://www.articulo14.es/politica/elecciones-generales/cuando-se-forma-el-nuevo-gobierno-tras-las-elecciones-generales-20261130.html" },
    { titulo: "Sánchez dimite al frente del PSOE (Qué!)", url: "https://www.que.es/2026/11/30/sanchez-dimite-psoe-gestora/" },
    { titulo: "PSOE designa a Francina Armengol (Telesur)", url: "https://www.telesurtv.net/psoe-francina-armengol-lider-sanchez/" },
  ],
  revisado: "2026-12-29",
};

export const PROXIMAS_CITAS = [
  { fecha: "2027-01-12", texto: "Empieza el debate de investidura de Feijóo en el Congreso, a las 12:00." },
  { fecha: "2027-01-13", texto: "Primera votación de investidura, prevista hacia el mediodía. Hacen falta 176 síes." },
  { fecha: "2027-01-20", texto: "Santos Cerdán declara en el caso Leire Díez. Javier Pérez Dolset va el 13 y Leire Díez, el 18." },
  { fecha: "2027-02-08", texto: "Empieza el juicio principal del caso 3% en la Audiencia Nacional, según el calendario previsto." },
  { fecha: "2027-02-26", texto: "Zapatero vuelve a declarar como investigado en el caso Plus Ultra." },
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

// Parlamentos autonómicos: escaños por candidatura en las últimas elecciones.
// Puede haber cambios posteriores por diputados que dejan su grupo.
export interface Parlamento {
  comunidad: string; // slug de AUTONOMIAS
  nombre: string;
  ultimas: string;
  web: string;
  reparto: [siglas: string, escanos: number, familia: string][];
}

export const PARLAMENTOS: Parlamento[] = [
  { comunidad: "andalucia", nombre: "Parlamento de Andalucía", ultimas: "17 de mayo de 2026", web: "https://www.parlamentodeandalucia.es", reparto: [["PP", 53, "pp"], ["PSOE", 28, "psoe"], ["Vox", 15, "vox"], ["Adelante Andalucía", 8, "otros"], ["Por Andalucía", 5, "sumar"]] },
  { comunidad: "aragon", nombre: "Cortes de Aragón", ultimas: "febrero de 2026", web: "https://www.cortesaragon.es", reparto: [["PP", 26, "pp"], ["PSOE", 18, "psoe"], ["Vox", 14, "vox"], ["CHA", 6, "otros"], ["Teruel Existe", 2, "otros"], ["IU", 1, "iu"]] },
  { comunidad: "asturias", nombre: "Junta General del Principado de Asturias", ultimas: "28 de mayo de 2023", web: "https://www.jgpa.es", reparto: [["PSOE", 19, "psoe"], ["PP", 17, "pp"], ["Vox", 4, "vox"], ["Convocatoria por Asturies", 3, "iu"], ["Podemos", 1, "podemos"], ["Foro", 1, "otros"]] },
  { comunidad: "baleares", nombre: "Parlament de les Illes Balears", ultimas: "28 de mayo de 2023", web: "https://www.parlamentib.es", reparto: [["PP", 25, "pp"], ["PSIB-PSOE", 18, "psoe"], ["Vox", 8, "vox"], ["Més per Mallorca", 4, "otros"], ["Més per Menorca", 2, "otros"], ["Unidas Podemos", 1, "podemos"], ["Sa Unió de Formentera", 1, "otros"]] },
  { comunidad: "canarias", nombre: "Parlamento de Canarias", ultimas: "28 de mayo de 2023", web: "https://www.parcan.es", reparto: [["PSOE", 23, "psoe"], ["CC", 19, "cc"], ["PP", 15, "pp"], ["NC-BC", 5, "otros"], ["Vox", 4, "vox"], ["ASG", 3, "otros"], ["AHI", 1, "otros"]] },
  { comunidad: "cantabria", nombre: "Parlamento de Cantabria", ultimas: "28 de mayo de 2023", web: "https://parlamento-cantabria.es", reparto: [["PP", 15, "pp"], ["PRC", 8, "otros"], ["PSOE", 8, "psoe"], ["Vox", 4, "vox"]] },
  { comunidad: "castilla-la-mancha", nombre: "Cortes de Castilla-La Mancha", ultimas: "28 de mayo de 2023", web: "https://www.cortesclm.es", reparto: [["PSOE", 17, "psoe"], ["PP", 12, "pp"], ["Vox", 4, "vox"]] },
  { comunidad: "castilla-y-leon", nombre: "Cortes de Castilla y León", ultimas: "15 de marzo de 2026", web: "https://www.ccyl.es", reparto: [["PP", 33, "pp"], ["PSOE", 30, "psoe"], ["Vox", 14, "vox"], ["UPL", 3, "otros"], ["Soria ¡Ya!", 1, "otros"], ["Por Ávila", 1, "otros"]] },
  { comunidad: "cataluna", nombre: "Parlament de Catalunya", ultimas: "12 de mayo de 2024", web: "https://www.parlament.cat", reparto: [["PSC", 42, "psoe"], ["Junts", 35, "junts"], ["ERC", 20, "erc"], ["PP", 15, "pp"], ["Vox", 11, "vox"], ["Comuns", 6, "sumar"], ["CUP", 4, "cup"], ["Aliança Catalana", 2, "otros"]] },
  { comunidad: "comunidad-valenciana", nombre: "Corts Valencianes", ultimas: "28 de mayo de 2023", web: "https://www.cortsvalencianes.es", reparto: [["PP", 40, "pp"], ["PSPV-PSOE", 31, "psoe"], ["Compromís", 15, "compromis"], ["Vox", 13, "vox"]] },
  { comunidad: "extremadura", nombre: "Asamblea de Extremadura", ultimas: "diciembre de 2025", web: "https://www.asambleaex.es", reparto: [["PP", 29, "pp"], ["PSOE", 18, "psoe"], ["Vox", 11, "vox"], ["Unidas por Extremadura", 7, "iu"]] },
  { comunidad: "galicia", nombre: "Parlamento de Galicia", ultimas: "18 de febrero de 2024", web: "https://www.parlamentodegalicia.gal", reparto: [["PP", 40, "pp"], ["BNG", 25, "bng"], ["PSdeG-PSOE", 9, "psoe"], ["Democracia Ourensana", 1, "otros"]] },
  { comunidad: "la-rioja", nombre: "Parlamento de La Rioja", ultimas: "28 de mayo de 2023", web: "https://www.parlamento-larioja.org", reparto: [["PP", 17, "pp"], ["PSOE", 12, "psoe"], ["Vox", 2, "vox"], ["Podemos-IU", 2, "podemos"]] },
  { comunidad: "madrid", nombre: "Asamblea de Madrid", ultimas: "28 de mayo de 2023", web: "https://www.asambleamadrid.es", reparto: [["PP", 70, "pp"], ["Más Madrid", 27, "sumar"], ["PSOE", 27, "psoe"], ["Vox", 11, "vox"]] },
  { comunidad: "murcia", nombre: "Asamblea Regional de Murcia", ultimas: "28 de mayo de 2023", web: "https://www.asambleamurcia.es", reparto: [["PP", 21, "pp"], ["PSOE", 13, "psoe"], ["Vox", 9, "vox"], ["Podemos-IU", 2, "podemos"]] },
  { comunidad: "navarra", nombre: "Parlamento de Navarra", ultimas: "28 de mayo de 2023", web: "https://www.parlamentodenavarra.es", reparto: [["UPN", 15, "upn"], ["PSN-PSOE", 11, "psoe"], ["EH Bildu", 9, "bildu"], ["Geroa Bai", 7, "pnv"], ["PP", 3, "pp"], ["Contigo Navarra", 3, "sumar"], ["Vox", 2, "vox"]] },
  { comunidad: "pais-vasco", nombre: "Parlamento Vasco", ultimas: "21 de abril de 2024", web: "https://www.legebiltzarra.eus", reparto: [["PNV", 27, "pnv"], ["EH Bildu", 27, "bildu"], ["PSE-EE", 12, "psoe"], ["PP", 7, "pp"], ["Sumar", 1, "sumar"], ["Vox", 1, "vox"]] },
  { comunidad: "ceuta", nombre: "Asamblea de Ceuta", ultimas: "28 de mayo de 2023", web: "https://www.ceuta.es", reparto: [["PP", 9, "pp"], ["PSOE", 6, "psoe"], ["Vox", 5, "vox"], ["MDyC", 3, "otros"], ["Ceuta Ya!", 2, "otros"]] },
  { comunidad: "melilla", nombre: "Asamblea de Melilla", ultimas: "28 de mayo de 2023", web: "https://www.melilla.es", reparto: [["PP", 14, "pp"], ["CpM", 5, "otros"], ["PSOE", 3, "psoe"], ["Vox", 2, "vox"], ["SML", 1, "otros"]] },
];

export const PARLAMENTOS_FUENTE = {
  titulo: "Composition of the Spanish autonomous parliaments (Wikipedia) y resultados de las andaluzas de 2026",
  url: "https://en.wikipedia.org/wiki/Composition_of_the_Spanish_autonomous_parliaments",
  revisado: "2026-12-06",
};
