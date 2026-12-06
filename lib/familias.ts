// Agrupa las siglas oficiales (grupos del Congreso, listas municipales) en familias
// para poder contar y colorear. Las siglas originales se muestran siempre junto a la familia.

export interface Familia {
  id: string;
  nombre: string;
  color: string;
  partido?: string; // slug de /partidos si existe ficha
}

export const FAMILIAS: Familia[] = [
  { id: "pp", nombre: "PP", color: "#1f5fbf", partido: "pp" },
  { id: "psoe", nombre: "PSOE", color: "#d2232a", partido: "psoe" },
  { id: "vox", nombre: "Vox", color: "#4c9a2a", partido: "vox" },
  { id: "sumar", nombre: "Sumar y aliados", color: "#d6336c" },
  { id: "podemos", nombre: "Podemos", color: "#6b2e68", partido: "podemos" },
  { id: "iu", nombre: "IU", color: "#b3123a" },
  { id: "junts", nombre: "Junts", color: "#1aa6a0", partido: "junts" },
  { id: "erc", nombre: "ERC", color: "#e6a100" },
  { id: "pnv", nombre: "PNV", color: "#2f7d5b", partido: "pnv" },
  { id: "bildu", nombre: "EH Bildu", color: "#5e9e2f" },
  { id: "bng", nombre: "BNG", color: "#6aa7d8" },
  { id: "cc", nombre: "Coalición Canaria", color: "#e2b100", partido: "cc" },
  { id: "upn", nombre: "UPN", color: "#2a52be" },
  { id: "compromis", nombre: "Compromís", color: "#e46c0a" },
  { id: "cup", nombre: "CUP", color: "#c9a800" },
  { id: "mixto", nombre: "Grupo Mixto", color: "#8a93a3" },
  { id: "otros", nombre: "Agrupaciones locales y otros", color: "#9aa3ae" },
];

const POR_ID = new Map(FAMILIAS.map((f) => [f.id, f]));
export const familia = (id: string) => POR_ID.get(id) ?? POR_ID.get("otros")!;

const norma = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase();

// Orden importante: las reglas más concretas primero.
const REGLAS: [RegExp, string][] = [
  [/\bUPN\b|UNION DEL PUEBLO NAVARRO/, "upn"],
  [/\bJUNTS\b|JXCAT|JUNTSXCAT|\bJXC\b/, "junts"],
  [/\bERC\b|ESQUERRA REPUBLICANA|REPUBLICANO/, "erc"],
  [/\bCUP\b/, "cup"],
  [/\bPSOE\b|\bPSC\b|PSDEG|PSE-EE|\bPSN\b|PSPV|SOCIALISTA/, "psoe"],
  [/\bPP\b|P\.P\.|PARTIDO POPULAR|PARLAMENTARIO POPULAR/, "pp"],
  [/\bVOX\b/, "vox"],
  [/EAJ|\bPNV\b|\bVASCO\b/, "pnv"],
  [/BILDU/, "bildu"],
  [/\bBNG\b|BLOQUE NACIONALISTA/, "bng"],
  [/\bCCA?\b|COALICION CANARIA|CC-PNC|CC-AHI/, "cc"],
  [/COMPROMIS/, "compromis"],
  [/PODEMOS/, "podemos"],
  [/SUMAR|COMUNS|EN COMU|MAS MADRID|MES PER/, "sumar"],
  [/\bIU\b|IZQUIERDA UNIDA|\bIULV\b|\bEUPV\b|\bEUIB\b/, "iu"],
  [/\bGMX\b|MIXTO/, "mixto"],
];

export function familiaDe(siglas: string | null | undefined): Familia {
  const t = norma(siglas ?? "");
  for (const [patron, id] of REGLAS) if (patron.test(t)) return familia(id);
  return familia("otros");
}

// Códigos de grupo que usa el Congreso en el JSON de cada votación.
export const GRUPOS_CONGRESO: Record<string, string> = {
  GP: "Popular",
  GS: "Socialista",
  GVOX: "VOX",
  GSUMAR: "Sumar",
  GR: "Republicano (ERC)",
  GJxCAT: "Junts per Catalunya",
  "GEH Bildu": "EH Bildu",
  "GV (EAJ-PNV)": "Vasco (EAJ-PNV)",
  GMx: "Mixto",
};
export const nombreGrupo = (codigo: string) => GRUPOS_CONGRESO[codigo] ?? codigo;

const FAMILIA_GRUPO: Record<string, string> = {
  GP: "pp",
  GS: "psoe",
  GVOX: "vox",
  GSUMAR: "sumar",
  GR: "erc",
  GJxCAT: "junts",
  "GEH Bildu": "bildu",
  "GV (EAJ-PNV)": "pnv",
  GMx: "mixto",
};
export const familiaDeGrupo = (codigo: string) => (FAMILIA_GRUPO[codigo] ? familia(FAMILIA_GRUPO[codigo]) : familiaDe(codigo));
