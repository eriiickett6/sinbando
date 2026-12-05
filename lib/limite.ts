import "server-only";

// Límite de peticiones en memoria por clave (IP). Vale para un solo servidor.
// Si despliegas en varias instancias, cámbialo por Upstash Redis o similar.
const ventanas = new Map<string, { inicio: number; cuenta: number }>();

export function permitir(clave: string, maximo: number, ventanaMs: number): boolean {
  const ahora = Date.now();
  const actual = ventanas.get(clave);
  if (!actual || ahora - actual.inicio > ventanaMs) {
    ventanas.set(clave, { inicio: ahora, cuenta: 1 });
    if (ventanas.size > 10_000) {
      for (const [k, v] of ventanas) if (ahora - v.inicio > ventanaMs) ventanas.delete(k);
    }
    return true;
  }
  actual.cuenta += 1;
  return actual.cuenta <= maximo;
}
