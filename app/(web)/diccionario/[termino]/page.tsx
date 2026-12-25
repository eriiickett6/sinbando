import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Anuncio } from "@/components/Anuncio";
import { JsonLd, migas } from "@/components/JsonLd";
import { TarjetaCaso } from "@/components/TarjetaCaso";
import { todosLosCasos } from "@/lib/consultas";
import { GLOSARIO, terminoPorSlug } from "@/lib/data/glosario";
import { SITE } from "@/lib/site";

type Params = Promise<{ termino: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const t = terminoPorSlug((await params).termino);
  return t ? { title: `${t.nombre}: qué es${t.busca?.length ? " y casos reales" : ""}`, description: t.breve } : {};
}

export default async function PaginaTermino({ params }: { params: Params }) {
  const t = terminoPorSlug((await params).termino);
  if (!t) notFound();
  const casos = t.busca?.length
    ? todosLosCasos().filter((c) => {
        const todo = JSON.stringify([c.entradilla, c.resumen, c.probado, c.pendiente, c.tribunal, c.personas, c.relacionPartido]).toLowerCase();
        return t.busca!.some((b) => todo.includes(b.toLowerCase()));
      })
    : [];
  const rel = (t.relacionados ?? []).map(terminoPorSlug).filter((x) => !!x);
  const otros = GLOSARIO.filter((x) => x.tema === t.tema && x.slug !== t.slug).slice(0, 8);
  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/diccionario">Diccionario</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{t.nombre}</h1>
        <p>{t.breve}</p>
      </header>
      <div className="dos-columnas">
        <div>
          {t.texto.map((p) => <p key={p}>{p}</p>)}
          {t.ojo && <p className="ojo"><strong>No lo confundas.</strong> {t.ojo}</p>}
          {t.norma && <p className="nota">Dónde se regula: {t.norma}. Es una explicación general, no asesoramiento legal.</p>}
        </div>
        <aside>
          {rel.length > 0 && (
            <div className="panel">
              <h2>Relacionadas</h2>
              <ul>{rel.map((x) => <li key={x.slug}><Link href={`/diccionario/${x.slug}`}>{x.nombre}</Link></li>)}</ul>
            </div>
          )}
          <div className="panel">
            <h2>Más de {t.tema.toLowerCase()}</h2>
            <ul>{otros.map((x) => <li key={x.slug}><Link href={`/diccionario/${x.slug}`}>{x.nombre}</Link></li>)}</ul>
          </div>
        </aside>
      </div>
      <Anuncio hueco="articulo" />
      {casos.length > 0 && (
        <section className="bloque" aria-labelledby="t-casos">
          <h2 id="t-casos">Casos donde aparece</h2>
          <p>El estado de cada caso dice si hay condena, si se puede recurrir o si hubo absolución.</p>
          <ul className="casos">{casos.slice(0, 6).map((c) => <TarjetaCaso key={c.slug} caso={c} />)}</ul>
          {casos.length > 6 && <p>Hay {casos.length} en total. <Link href="/casos">Ver todos los casos</Link>.</p>}
        </section>
      )}
      <JsonLd datos={[
        migas([["Portada", "/"], ["Diccionario", "/diccionario"], [t.nombre, `/diccionario/${t.slug}`]]),
        { "@type": "DefinedTerm", name: t.nombre, description: t.breve, url: `${SITE.url}/diccionario/${t.slug}`, inDefinedTermSet: `${SITE.url}/diccionario` },
      ]} />
    </div>
  );
}
