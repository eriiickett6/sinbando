import "server-only";

// Filtro de comentarios en dos pasos: una lista de palabras (gratis) y, si hay clave, una revisión con Claude Haiku.
// Lo que no pasa queda "retenido" para que lo mire el administrador; no se borra.
const PROHIBIDAS = [
  /\b(hij[oa]s? de puta|maric[oó]n|subnormal|retrasad[oa]|put[oa]s?|zorra|panchit[oa]|moro de mierda|sudaca)\b/i,
  /\b(matar|fusilar|colgar|degollar)\w* (a|al|a la|a los)\b/i,
  /\b(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])\b/, // DNI o NIE
  /\b(\+?34)?[ -]?[6789]\d{2}[ -]?\d{3}[ -]?\d{3}\b/, // teléfonos
  /https?:\/\//i, // enlaces: frenan el spam
];

export type Veredicto = { ok: true } | { ok: false; motivo: string };

export async function revisarComentario(texto: string): Promise<Veredicto> {
  for (const r of PROHIBIDAS) if (r.test(texto)) return { ok: false, motivo: "Filtro automático de palabras" };
  if (/(.)\1{7,}/.test(texto) || texto.replace(/[^A-ZÁÉÍÓÚÑ]/g, "").length > texto.length * 0.7) {
    return { ok: false, motivo: "Parece spam" };
  }
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) return { ok: true };
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.NOTICIAS_MODELO_TRIAJE ?? "claude-haiku-5-5",
        max_tokens: 200,
        system:
          "Moderas comentarios de una web española de política. Se permite criticar con dureza a políticos, partidos e ideas. NO se permite: insultos o amenazas a personas, odio por origen, religión, sexo u orientación, datos personales de particulares, acusar de delitos a alguien con nombre sin decir que es una opinión o sin base, spam o publicidad.",
        tools: [
          {
            name: "veredicto",
            description: "Decisión de moderación",
            input_schema: { type: "object", properties: { permitido: { type: "boolean" }, motivo: { type: "string" } }, required: ["permitido"] },
          },
        ],
        tool_choice: { type: "tool", name: "veredicto" },
        messages: [{ role: "user", content: `Comentario:\n"""${texto}"""` }],
      }),
      signal: AbortSignal.timeout(15000),
    });
    const json = await res.json();
    const v = json?.content?.find((b: { type: string }) => b.type === "tool_use")?.input;
    if (v && v.permitido === false) return { ok: false, motivo: `IA: ${String(v.motivo ?? "no cumple las normas").slice(0, 200)}` };
    return { ok: true };
  } catch {
    // Si la IA no responde, el comentario se publica: la lista de palabras ya lo ha filtrado.
    return { ok: true };
  }
}
