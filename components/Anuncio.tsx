import { ADSENSE_CLIENT, slotAnuncio, type HuecoAnuncio } from "@/lib/monetizacion";
import { patrocinioPara } from "@/lib/patrocinios";
import { AdSense } from "./AdSense";

/**
 * Hueco de publicidad. Primero, un patrocinio vendido directamente; si no hay, AdSense; si tampoco, no ocupa espacio.
 * No se usa en las fichas de caso: lo prometemos en /financiacion.
 */
export function Anuncio({ hueco }: { hueco: HuecoAnuncio }) {
  const p = patrocinioPara(hueco);
  if (p)
    return (
      <aside className="anuncio patrocinio" data-hueco={hueco} aria-label="Publicidad">
        <span className="anuncio-etiqueta">Publicidad de {p.marca}</span>
        <a href={`/ir/${p.id}`} target="_blank" rel="sponsored noopener">
          <strong>{p.titulo}</strong>
          {p.texto && <span>{p.texto}</span>}
          <span className="patrocinio-boton">{p.boton}</span>
        </a>
      </aside>
    );
  const slot = slotAnuncio(hueco);
  if (!ADSENSE_CLIENT || !slot) return null;
  return (
    <aside className="anuncio" data-hueco={hueco} aria-label="Publicidad">
      <span className="anuncio-etiqueta">Publicidad</span>
      <AdSense cliente={ADSENSE_CLIENT} slot={slot} />
    </aside>
  );
}
