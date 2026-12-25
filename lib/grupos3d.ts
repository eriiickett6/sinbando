import { CONGRESO_2026 } from "@/lib/data/pactos";

// De izquierda a derecha, como se sientan en el dibujo del hemiciclo
const ORDEN = ["Frente Amplio", "EH Bildu", "BNG", "Compromís", "Adelante Andalucía", "PSOE", "ERC", "Junts", "PNV", "CC", "UPN-PP", "PP", "Vox"];

export const GRUPOS_3D = ORDEN.map((s) => CONGRESO_2026.grupos.find((g) => g.siglas === s)!)
  .filter(Boolean)
  .map(({ siglas, escanos, color }) => ({ siglas, escanos, color }));
export const MAYORIA = CONGRESO_2026.mayoria;
