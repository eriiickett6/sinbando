import { ADSENSE_CLIENT } from "@/lib/monetizacion";

export const dynamic = "force-dynamic";

// AdSense exige este archivo para pagar bien los anuncios. Se genera solo con ADSENSE_CLIENT del .env.
// ADS_TXT_EXTRA permite añadir líneas de otras redes, separadas por "|".
export function GET() {
  const lineas = ADSENSE_CLIENT ? [`google.com, ${ADSENSE_CLIENT.replace("ca-", "")}, DIRECT, f08c47fec0942fa0`] : [];
  for (const l of (process.env.ADS_TXT_EXTRA ?? "").split("|")) if (/^[\w.-]+, ?[\w-]+, ?(DIRECT|RESELLER)(, ?\w+)?$/i.test(l.trim())) lineas.push(l.trim());
  if (!lineas.length) return new Response("Sin anuncios configurados\n", { status: 404 });
  return new Response(`${lineas.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
