import { headers } from "next/headers";
import { ADSENSE_CLIENT, slotAnuncio, type HuecoAnuncio } from "@/lib/monetizacion";

/** Hueco de publicidad. Si no hay anuncios configurados en el .env, no ocupa espacio. */
export async function Anuncio({ hueco }: { hueco: HuecoAnuncio }) {
  const slot = slotAnuncio(hueco);
  if (!ADSENSE_CLIENT || !slot) return null;
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <aside className="anuncio" data-hueco={hueco} aria-label="Publicidad">
      <span className="anuncio-etiqueta">Publicidad</span>
      <ins className="adsbygoogle" data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: "(adsbygoogle=window.adsbygoogle||[]).push({});" }} />
    </aside>
  );
}
