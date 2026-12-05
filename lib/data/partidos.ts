import type { Partido } from "../types";

export const PARTIDOS: Partido[] = [
  { slug: "pp", nombre: "Partido Popular", siglas: "PP" },
  { slug: "psoe", nombre: "Partido Socialista Obrero Español", siglas: "PSOE" },
  {
    slug: "cdc",
    nombre: "Convergència Democràtica de Catalunya",
    siglas: "CDC",
    nota: "Partido disuelto. Incluye a su sucesor, el PDeCAT, también extinguido.",
  },
  { slug: "pnv", nombre: "Partido Nacionalista Vasco", siglas: "PNV" },
  { slug: "podemos", nombre: "Podemos", siglas: "Podemos" },
  { slug: "vox", nombre: "Vox", siglas: "Vox" },
];

export const PARTIDOS_PENDIENTES = ["Sumar", "ERC", "Junts", "EH Bildu", "BNG", "Coalición Canaria", "UPN"];
