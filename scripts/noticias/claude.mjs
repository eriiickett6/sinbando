// Llamadas a la API de Claude con control de gasto. La clave va en .env (ANTHROPIC_API_KEY), nunca en el código.
import { guardar, leer } from "../importar/comun.mjs";

export const MODELO_REDACCION = process.env.NOTICIAS_MODELO ?? "claude-sonnet-5-5";
export const MODELO_TRIAJE = process.env.NOTICIAS_MODELO_TRIAJE ?? "claude-haiku-5-5";

// Precio en dólares por millón de tokens (entrada, salida). Revisar si Anthropic cambia precios.
const PRECIOS = {
  "claude-sonnet-5-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-opus-5-5": [4, 20],
};

const GASTO = "noticias/gasto.json";
const mesActual = () => new Date().toISOString().slice(0, 7);

export async function gastoDelMes() {
  const g = (await leer(GASTO)) ?? {};
  return g.mes === mesActual() ? g : { mes: mesActual(), usd: 0, llamadas: 0 };
}

export function limiteMensual() {
  return Number(process.env.NOTICIAS_GASTO_MAX_MES ?? 20);
}

async function apuntar(modelo, uso) {
  const [pe, ps] = PRECIOS[modelo] ?? [4, 20];
  const coste = ((uso?.input_tokens ?? 0) * pe + (uso?.output_tokens ?? 0) * ps) / 1e6;
  const g = await gastoDelMes();
  g.usd = Math.round((g.usd + coste) * 10000) / 10000;
  g.llamadas += 1;
  await guardar(GASTO, g);
}

/**
 * Pide a Claude que rellene una herramienta (así la respuesta llega siempre como JSON válido).
 * Devuelve el objeto con los campos de la herramienta.
 */
export async function pedir({ modelo, sistema, mensaje, herramienta, maxTokens = 2000 }) {
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) throw new Error("Falta ANTHROPIC_API_KEY en el .env");
  const g = await gastoDelMes();
  if (g.usd >= limiteMensual()) throw new Error(`Límite de gasto del mes alcanzado (${g.usd} $ de ${limiteMensual()} $)`);

  for (let intento = 1; ; intento++) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: modelo,
        max_tokens: maxTokens,
        system: sistema,
        tools: [herramienta],
        tool_choice: { type: "tool", name: herramienta.name },
        messages: [{ role: "user", content: mensaje }],
      }),
      signal: AbortSignal.timeout(120000),
    });
    if ((res.status === 429 || res.status >= 500) && intento < 4) {
      await new Promise((r) => setTimeout(r, 5000 * intento));
      continue;
    }
    const json = await res.json();
    if (!res.ok) throw new Error(`API de Claude ${res.status}: ${json?.error?.message ?? "error"}`);
    await apuntar(modelo, json.usage);
    const bloque = json.content?.find((b) => b.type === "tool_use");
    if (!bloque) throw new Error("La respuesta no trae el JSON esperado");
    return bloque.input;
  }
}
