// Color de identificación de cada partido (aproximado a su color corporativo) y si necesita texto oscuro encima.
// Se aplica con el atributo data-partido="clave" y las reglas de globals.css (la CSP no permite estilos en línea).
export const COLOR_PARTIDO: Record<string, { color: string; claro?: boolean }> = {
  pp: { color: "#1f5fbf" },
  psoe: { color: "#d2232a" },
  vox: { color: "#4c9a2a" },
  sumar: { color: "#d6336c" },
  "frente-amplio": { color: "#c2185b" },
  podemos: { color: "#6b2e68" },
  junts: { color: "#1aa6a0" },
  cdc: { color: "#e07b00" },
  udc: { color: "#2d4f9e" },
  erc: { color: "#f2b200", claro: true },
  pnv: { color: "#2f7d5b" },
  bildu: { color: "#5e9e2f" },
  bng: { color: "#7fb6e3", claro: true },
  compromis: { color: "#e46c0a" },
  cc: { color: "#f2c200", claro: true },
  upn: { color: "#2a52be" },
  adelante: { color: "#2e7d32" },
  gil: { color: "#5b7f2a" },
  pil: { color: "#8a5a2b" },
};

export const esClaro = (clave: string) => COLOR_PARTIDO[clave]?.claro === true;
