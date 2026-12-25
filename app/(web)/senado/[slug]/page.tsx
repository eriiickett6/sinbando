import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Anuncio } from "@/components/Anuncio";
import { Retrato, Siglas, TarjetaCargo } from "@/components/Diputado";
import { JsonLd, migas } from "@/components/JsonLd";
import { FUENTES_GOBIERNO, ministroSenador } from "@/lib/data/gobierno-central";
import { clavePartido, fotoDe, nombreCorto, PARTIDOS_XVI } from "@/lib/diputados";
import { fechaLarga } from "@/lib/formato";
import { cargoSenador, CARGOS_SENADO, fuentesDe, porMadrid, senador, senadoXVI, sueldoSenador } from "@/lib/senadores";
import { SITE } from "@/lib/site";
import { euros, eurosRedondos, FUENTES_SENADO, sueldoSenado } from "@/lib/sueldos";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const s = senador((await params).slug);
  if (!s) return {};
  return {
    title: `${nombreCorto(s)}: sueldo y cargo en el Senado`,
    description: `Cuánto cobra ${nombreCorto(s)} (${s.partido}) como senador: ${euros(sueldoSenador(s).total)} brutos al mes. ${cargoSenador(s) ?? "Escaño"} por ${s.provincia}, con el desglose y las fuentes.`,
  };
}

export default async function FichaSenador({ params }: { params: Params }) {
  const s = senador((await params).slug);
  if (!s) notFound();
  const { lista, revisado } = senadoXVI();
  const cargo = CARGOS_SENADO[s.slug];
  const ministro = ministroSenador(s.slug);
  const visible = cargoSenador(s);
  const { partes, total } = sueldoSenador(s);
  const foto = fotoDe(s.slug);
  const vecinos = lista.filter((x) => x.provincia === s.provincia && x.slug !== s.slug);
  const fuentes = [...FUENTES_SENADO, ...(ministro ? FUENTES_GOBIERNO : []), ...(cargo ? [cargo.fuente] : []), ...fuentesDe(s)];
  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/">Portada</Link></li><li><Link href="/senado">Senadores</Link></li><li><Link href={`/senado?lugar=${encodeURIComponent(s.provincia)}`}>{s.provincia}</Link></li></ol></nav>
      <header className="ficha-diputado" data-partido={clavePartido(s.partido)}>
        <Retrato d={s} grande />
        <div>
          <h1>{nombreCorto(s)}</h1>
          <p>{visible ? `${visible}. ` : ""}Escaño en el Senado por {s.provincia}.</p>
          <p><Siglas partido={s.partido} /></p>
          {foto && <p className="credito-foto">Foto: {foto.credito}</p>}
        </div>
      </header>
      <div className="dos-columnas-diputado">
        <section className="bloque" aria-labelledby="t-sueldo">
          <h2 id="t-sueldo">Cuánto le corresponde</h2>
          <p className="sueldo-total"><strong>{euros(total)}</strong> brutos al mes</p>
          <table className="tabla-sueldo">
            <caption className="sr">Desglose mensual</caption>
            <tbody>{partes.map((p) => <tr key={p.nombre}><th scope="row">{p.nombre}{p.exento && <span>No paga IRPF</span>}</th><td>{euros(p.importe)}</td></tr>)}</tbody>
          </table>
          {ministro
            ? <p>Mientras siga en el Gobierno cobra como ministro, no la asignación del Senado. Cuando lo deje, le corresponderán {euros(sueldoSenado(porMadrid(s)).total)} al mes como senador sin cargo.</p>
            : <p>El Senado paga en 14 pagas: son unos {eurosRedondos(total * 14)} al año{cargo ? " si mantiene el cargo todo el año" : ""}.</p>}
          {cargo?.previsto && <p>El complemento es una previsión: se cobra cuando se constituye el grupo, con plazo hasta el 30 de diciembre.</p>}
          <p>Es la cifra que fija el Senado para su puesto, no su nómina. Quien ya cobra otro sueldo público no puede cobrar los dos. <Link href="/sueldos">Comparar sueldos</Link>.</p>
        </section>
        <section className="bloque" aria-labelledby="t-datos">
          <h2 id="t-datos">Datos</h2>
          <dl className="datos-diputado">
            <div><dt>Nombre completo</dt><dd>{s.nombre}</dd></div>
            <div><dt>Cargo</dt><dd>{visible ?? "Ninguno conocido en la Mesa ni en la dirección de un grupo"}</dd></div>
            <div><dt>Partido</dt><dd>{PARTIDOS_XVI[s.partido]?.nombre ?? s.partido}</dd></div>
            {s.candidatura && <div><dt>Candidatura</dt><dd>{s.candidatura}</dd></div>}
            <div><dt>Cómo llegó</dt><dd>{s.designadoPor ? `Por designación: ${s.designadoPor}` : `Elegido en las urnas el 29 de noviembre de 2026 por ${s.provincia}`}</dd></div>
            {s.grupo && <div><dt>Grupo</dt><dd>{s.grupo}</dd></div>}
          </dl>
        </section>
      </div>
      <Anuncio hueco="horizontal" />
      {vecinos.length > 0 && (
        <section className="bloque" aria-labelledby="t-prov">
          <h2 id="t-prov">Más senadores por {s.provincia}</h2>
          <ul className="rejilla-diputados">{vecinos.map((x) => <TarjetaCargo key={x.slug} d={x} href={`/senado/${x.slug}`} importe={sueldoSenador(x).total} detalle={cargoSenador(x) ?? `Por ${x.provincia}`} />)}</ul>
        </section>
      )}
      <section className="bloque" aria-labelledby="t-fuentes">
        <h2 id="t-fuentes">Fuentes</h2>
        <ul>{fuentes.map((f) => <li key={f.url}><a href={f.url} rel="noopener">{f.titulo}</a></li>)}</ul>
        <p className="nota-datos">Revisado el {fechaLarga(revisado)}. ¿Hay un error? <Link href="/rectificar">Pide una rectificación</Link>.</p>
      </section>
      <JsonLd datos={[
        migas([["Portada", "/"], ["Senadores", "/senado"], [nombreCorto(s), `/senado/${s.slug}`]]),
        { "@type": "Person", name: nombreCorto(s), ...(s.conocido ? { alternateName: s.nombre } : {}), url: `${SITE.url}/senado/${s.slug}`, jobTitle: visible ?? "Miembro del Senado", worksFor: { "@type": "GovernmentOrganization", name: "Senado de España" } },
      ]} />
    </div>
  );
}
