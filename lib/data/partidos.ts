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
  { slug: "junts", nombre: "Junts per Catalunya", siglas: "Junts" },
  { slug: "pnv", nombre: "Partido Nacionalista Vasco", siglas: "PNV" },
  { slug: "udc", nombre: "Unió Democràtica de Catalunya", siglas: "Unió", nota: "Partido disuelto en 2017." },
  { slug: "cc", nombre: "Coalición Canaria", siglas: "CC" },
  { slug: "gil", nombre: "Grupo Independiente Liberal", siglas: "GIL", nota: "Partido de Jesús Gil en Marbella, ya desaparecido." },
  { slug: "pil", nombre: "Partido de Independientes de Lanzarote", siglas: "PIL", nota: "Partido insular de Lanzarote." },
  { slug: "erc", nombre: "Esquerra Republicana de Catalunya", siglas: "ERC" },
  { slug: "upn", nombre: "Unión del Pueblo Navarro", siglas: "UPN" },
  { slug: "podemos", nombre: "Podemos", siglas: "Podemos" },
  { slug: "vox", nombre: "Vox", siglas: "Vox" },
];

export const PARTIDOS_PENDIENTES = ["Sumar", "EH Bildu", "BNG"];
