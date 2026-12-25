import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { JsonLd, migas } from "@/components/JsonLd";
import { GLOSARIO, TEMAS } from "@/lib/data/glosario";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Diccionario de política y tribunales",
  description: `Qué es la malversación, el cohecho, un aforado o una sentencia firme. ${GLOSARIO.length} palabras explicadas sin jerga y con casos reales.`,
};

export default function Diccionario() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Diccionario de política y tribunales</h1>
        <p>Las palabras que salen en las noticias, explicadas sin jerga. Cada una enlaza a los casos donde aparece.</p>
      </header>
      {TEMAS.map((t, i) => (
        <section key={t} className="bloque" aria-labelledby={`t-${i}`}>
          <h2 id={`t-${i}`}>{t}</h2>
          <dl className="diccionario">
            {GLOSARIO.filter((x) => x.tema === t).map((x) => (
              <div key={x.slug}>
                <dt><Link href={`/diccionario/${x.slug}`}>{x.nombre}</Link></dt>
                <dd>{x.breve}</dd>
              </div>
            ))}
          </dl>
          {i === 1 && <Anuncio hueco="horizontal" />}
        </section>
      ))}
      <JsonLd datos={[
        migas([["Portada", "/"], ["Guías", "/guias"], ["Diccionario", "/diccionario"]]),
        { "@type": "DefinedTermSet", "@id": `${SITE.url}/diccionario`, name: "Diccionario de política y tribunales", inLanguage: "es-ES", hasDefinedTerm: GLOSARIO.map((x) => ({ "@type": "DefinedTerm", name: x.nombre, description: x.breve, url: `${SITE.url}/diccionario/${x.slug}` })) },
      ]} />
    </div>
  );
}
