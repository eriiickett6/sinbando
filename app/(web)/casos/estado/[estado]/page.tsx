import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Anuncio } from "@/components/Anuncio";
import { JsonLd, migas } from "@/components/JsonLd";
import { TarjetaCaso } from "@/components/TarjetaCaso";
import { recuentoPorEstado, todosLosCasos } from "@/lib/consultas";
import { ESTADOS, esEstado } from "@/lib/estado";
import { SITE } from "@/lib/site";
import type { Estado } from "@/lib/types";

type Params = Promise<{ estado: string }>;
const TITULOS: Record<Estado, string> = {
  condena_firme: "Casos de corrupción con condena firme",
  condena_supremo: "Casos de corrupción condenados por el Tribunal Supremo",
  condena_recurrible: "Casos con condena que todavía se puede recurrir",
  anulada_parcial: "Casos con la condena anulada en parte",
  pendiente_sentencia: "Casos juzgados y pendientes de sentencia",
  pendiente_juicio: "Casos pendientes de juicio",
  investigado: "Casos que se están investigando",
  sancion_administrativa: "Casos con sanción administrativa",
  sobreseido: "Casos sobreseídos",
  absuelto: "Casos que acabaron en absolución",
  archivado: "Casos archivados",
};
const deRuta = (s: string) => s.replace(/-/g, "_");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const e = deRuta((await params).estado);
  if (!esEstado(e)) return {};
  const n = todosLosCasos({ estado: e }).length;
  return { title: TITULOS[e], description: `${n} ${n === 1 ? "caso" : "casos"} de políticos y partidos en España. ${ESTADOS[e].explicacion}`, robots: n ? undefined : { index: false } };
}

export default async function CasosPorEstado({ params }: { params: Params }) {
  const ruta = (await params).estado;
  const e = deRuta(ruta);
  if (!esEstado(e) || ruta.includes("_")) notFound();
  const casos = todosLosCasos({ estado: e });
  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/">Portada</Link></li><li><Link href="/casos">Casos</Link></li></ol></nav>
      <header className="pagina-cabeza">
        <h1>{TITULOS[e]}</h1>
        <p>{ESTADOS[e].explicacion} Hay {casos.length} en la web, de todos los partidos.</p>
      </header>
      <ul className="chips-enlace">
        {recuentoPorEstado().map((r) => (
          <li key={r.estado}><Link className="chip" aria-current={r.estado === e ? "true" : undefined} href={`/casos/estado/${r.estado.replace(/_/g, "-")}`}>{ESTADOS[r.estado].etiqueta} ({r.total})</Link></li>
        ))}
      </ul>
      <h2 className="sr">Lista de casos</h2>
      <ul className="casos">{casos.map((c) => <TarjetaCaso key={c.slug} caso={c} />)}</ul>
      <Anuncio hueco="horizontal" />
      <JsonLd datos={[
        migas([["Portada", "/"], ["Casos", "/casos"], [ESTADOS[e].etiqueta, `/casos/estado/${ruta}`]]),
        { "@type": "ItemList", name: TITULOS[e], itemListElement: casos.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.titulo, url: `${SITE.url}/casos/${c.slug}` })) },
      ]} />
    </div>
  );
}
