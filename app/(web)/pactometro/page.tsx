import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { Hemiciclo } from "@/components/Hemiciclo";
import { JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { CONGRESO_2026 } from "@/lib/data/pactos";
import { GRUPOS_3D, MAYORIA } from "@/lib/grupos3d";
import { SITE } from "@/lib/site";
import { Pactometro } from "./Pactometro";

const TITULO = "Pactómetro del Congreso en 3D: suma partidos y mira quién gobierna";
const DESCRIPCION = "Pactómetro con el resultado de las generales del 29 de noviembre de 2026. Elige quién vota sí, no o se abstiene y comprueba si hay investidura.";
export const metadata: Metadata = { title: TITULO, description: DESCRIPCION, openGraph: { title: TITULO, description: DESCRIPCION, type: "website" } };

const FAQ = [
  { p: "¿Cuántos escaños hacen falta para gobernar?", r: "Para ganar la investidura a la primera, 176 de los 350. En la segunda votación, 48 horas después, basta con más síes que noes." },
  { p: "¿Para qué sirve abstenerse?", r: "Una abstención no suma al sí ni al no. En la segunda votación puede hacer que un candidato gane con menos de 176 votos." },
  { p: "¿De qué elecciones son los datos?", r: "De las generales del 29 de noviembre de 2026, con el voto de los españoles residentes en el extranjero ya contado." },
];

export default function PaginaPactometro() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Pactómetro</h1>
        <p>Decide qué vota cada partido en una investidura y mira si salen los números. La suma es matemática: no dice si el pacto es probable.</p>
      </header>
      <Pactometro grupos={GRUPOS_3D} mayoria={MAYORIA} enlace={`${SITE.url}/pactometro`}><Hemiciclo /></Pactometro>
      <p className="nota">Fuente: <a href={CONGRESO_2026.fuente.url} rel="noopener nofollow" target="_blank">{CONGRESO_2026.fuente.titulo}</a>. {CONGRESO_2026.estado}</p>
      <Anuncio hueco="horizontal" />
      <div className="dos-columnas bloque">
        <Preguntas lista={FAQ} />
        <aside>
          <div className="panel">
            <h2>Ponlo en tu web</h2>
            <p>Gratis para medios, blogs y clases. Copia este código:</p>
            <code className="codigo-incrustar">{`<iframe src="${SITE.url}/incrustar/pactometro" title="Pactómetro de Sin Bando" width="100%" height="1080" loading="lazy" style="border:0"></iframe><p>Pactómetro de <a href="${SITE.url}/pactometro">Sin Bando</a></p>`}</code>
          </div>
          <div className="panel">
            <h2>Sigue</h2>
            <ul>
              <li><Link href="/como-se-elige-presidente">Cómo se elige al presidente</Link></li>
              <li><Link href="/programas">Qué propone cada partido</Link></li>
              <li><Link href="/pactos">Los pactos que ya existen</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      <JsonLd datos={[
        migas([["Portada", "/"], ["Guías", "/guias"], ["Pactómetro", "/pactometro"]]),
        { "@type": "WebApplication", name: "Pactómetro de Sin Bando", url: `${SITE.url}/pactometro`, description: DESCRIPCION, applicationCategory: "EducationalApplication", operatingSystem: "Cualquiera", inLanguage: "es-ES", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
      ]} />
    </div>
  );
}
