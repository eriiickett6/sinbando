import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Anuncio } from "@/components/Anuncio";
import { CreditoFoto, Retrato, Siglas, TarjetaDiputado } from "@/components/Diputado";
import { BarraVoto } from "@/components/Graficos";
import { JsonLd, migas } from "@/components/JsonLd";
import { FUENTES_GOBIERNO, ministroDiputado } from "@/lib/data/gobierno-central";
import { PARTIDOS } from "@/lib/data/partidos";
import { CARGOS, cargoVisible, clavePartido, diputado, diputados, FUENTE_ELECTOS, FUENTE_GRUPOS, grupoPrevisto, FUENTE_RENUNCIA, nombreCorto, PARTIDOS_XVI, sueldoDe } from "@/lib/diputados";
import { fechaLarga } from "@/lib/formato";
import { SITE } from "@/lib/site";
import { anualSinCargo, euros, eurosRedondos, FUENTES_SUELDO, sueldoMensual } from "@/lib/sueldos";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const d = diputado((await params).slug);
  if (!d) return {};
  return {
    title: `${nombreCorto(d)}: sueldo, cargo y partido`,
    description: `Cuánto cobra ${nombreCorto(d)} (${d.partido}) en el Congreso: ${euros(sueldoDe(d).total)} brutos al mes. ${cargoVisible(d) ?? "Escaño"} por ${d.provincia}, con el desglose y las fuentes.`,
  };
}

export default async function FichaDiputado({ params }: { params: Params }) {
  const d = diputado((await params).slug);
  if (!d) notFound();
  const { lista, revisado } = diputados();
  const cargo = CARGOS[d.slug];
  const ministro = ministroDiputado(d.slug);
  const visible = cargoVisible(d);
  const { partes, total } = sueldoDe(d);
  const clave = clavePartido(d.partido);
  const vecinos = lista.filter((x) => x.provincia === d.provincia && x.slug !== d.slug);
  const xv = d.xv;
  const totalXV = xv ? xv.si + xv.no + xv.abst + xv.novota : 0;
  const fuentes = [...FUENTES_SUELDO, FUENTE_ELECTOS, ...(ministro ? FUENTES_GOBIERNO : []), ...(!d.grupo && grupoPrevisto(d) ? [FUENTE_GRUPOS] : []), ...(cargo ? [cargo.fuente] : []), ...(d.sustituyeA && FUENTE_RENUNCIA[d.slug] ? [FUENTE_RENUNCIA[d.slug]] : [])];
  const num = (n: number) => n.toLocaleString("es-ES", { useGrouping: "always" as never });

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/">Portada</Link></li><li><Link href="/congreso">Diputados</Link></li><li><Link href={`/congreso?provincia=${encodeURIComponent(d.provincia)}`}>{d.provincia}</Link></li></ol></nav>
      <header className="ficha-diputado" data-partido={clave}>
        <Retrato d={d} grande />
        <div>
          <h1>{nombreCorto(d)}</h1>
          <p>{visible ? `${visible}. ` : ""}Escaño por {d.provincia}.</p>
          <p><Siglas partido={d.partido} /></p>
          <CreditoFoto slug={d.slug} />
        </div>
      </header>

      <div className="dos-columnas-diputado">
        <section className="bloque" aria-labelledby="t-sueldo">
          <h2 id="t-sueldo">Cuánto le corresponde</h2>
          <p className="sueldo-total"><strong>{euros(total)}</strong> brutos al mes</p>
          <table className="tabla-sueldo">
            <caption className="sr">Desglose mensual</caption>
            <tbody>
              {partes.map((p) => (
                <tr key={p.nombre}><th scope="row">{p.nombre}{p.exento && <span>No paga IRPF</span>}</th><td>{euros(p.importe)}</td></tr>
              ))}
            </tbody>
          </table>
          {cargo?.previsto && <p>El complemento de portavoz es una previsión: se cobra cuando se constituye el grupo, con plazo hasta el 4 de enero.</p>}
          {ministro && <p>Mientras siga en el Gobierno cobra como ministro, no la asignación del Congreso. Cuando lo deje, le corresponderán {euros(sueldoMensual(d.provincia).total)} al mes como diputado sin cargo.</p>}
          {!cargo && !ministro && <p>Al año son unos {eurosRedondos(anualSinCargo(d.provincia))}. Subirá si entra en la dirección de una comisión, que aún no se ha repartido.</p>}
          <p>Es la cifra que fija el Congreso para su puesto, no su nómina. Quien ya cobra otro sueldo público, como un ministro o un alcalde, no puede cobrar los dos. <Link href="/sueldo-diputados">Cómo funciona</Link>.</p>
        </section>

        <section className="bloque" aria-labelledby="t-datos">
          <h2 id="t-datos">Datos</h2>
          <dl className="datos-diputado">
            <div><dt>Nombre completo</dt><dd>{d.nombre}</dd></div>
            <div><dt>Cargo</dt><dd>{visible ?? "Ninguno en la Mesa ni como portavoz de grupo"}</dd></div>
            <div><dt>Partido</dt><dd>{PARTIDOS.some((p) => p.slug === clave) ? <Link href={`/partidos/${clave}`}>{PARTIDOS_XVI[d.partido]?.nombre ?? d.partido}</Link> : (PARTIDOS_XVI[d.partido]?.nombre ?? d.partido)}</dd></div>
            <div><dt>Candidatura</dt><dd>{d.candidatura}{d.puesto ? `, número ${d.puesto} de la lista` : ""}</dd></div>
            <div><dt>Circunscripción</dt><dd>{d.provincia}</dd></div>
            {d.grupo ? <div><dt>Grupo</dt><dd>{d.grupo}</dd></div> : grupoPrevisto(d) && <div><dt>Grupo previsto</dt><dd>{grupoPrevisto(d)}</dd></div>}
            {d.sustituyeA && <div><dt>Entra en lugar de</dt><dd>{d.sustituyeA}, que renunció al escaño</dd></div>}
            <div><dt>Legislatura anterior</dt><dd>{xv ? "Votó en el Congreso en la XV Legislatura" : "No votó en el Congreso en la XV Legislatura"}</dd></div>
          </dl>
        </section>
      </div>

      {xv && (
        <section className="bloque" aria-labelledby="t-votos">
          <h2 id="t-votos">Qué votó en la legislatura anterior</h2>
          <BarraVoto totales={{ presentes: totalXV - xv.novota, si: xv.si, no: xv.no, abst: xv.abst, novotan: xv.novota }} />
          <ul className="votos-xv">
            <li><b>{num(xv.si)}</b> a favor</li><li><b>{num(xv.no)}</b> en contra</li><li><b>{num(xv.abst)}</b> abstenciones</li><li><b>{num(xv.novota)}</b> sin votar</li>
          </ul>
          <p>{num(totalXV)} votaciones del Pleno entre el {fechaLarga(xv.desde)} y el {fechaLarga(xv.hasta)}, según los datos abiertos del Congreso. No votar no significa faltar sin motivo: el dato oficial no dice la causa. <Link href="/votaciones">Ver las votaciones</Link>.</p>
        </section>
      )}
      <Anuncio hueco="horizontal" />

      {vecinos.length > 0 && (
        <section className="bloque" aria-labelledby="t-prov">
          <h2 id="t-prov">Más diputados por {d.provincia}</h2>
          <ul className="rejilla-diputados">{vecinos.map((x) => <TarjetaDiputado key={x.slug} d={x} />)}</ul>
        </section>
      )}
      <section className="bloque" aria-labelledby="t-fuentes">
        <h2 id="t-fuentes">Fuentes</h2>
        <ul>{fuentes.map((f) => <li key={f.url}><a href={f.url} rel="noopener">{f.titulo}</a></li>)}</ul>
        <p className="nota-datos">Revisado el {fechaLarga(revisado)}. El Congreso publica la declaración de bienes y de intereses de cada diputado en <a href="https://www.congreso.es/es/transparencia/diputados" rel="noopener">su Portal de Transparencia</a>. ¿Hay un error? <Link href="/rectificar">Pide una rectificación</Link>.</p>
      </section>
      <JsonLd datos={[
        migas([["Portada", "/"], ["Diputados", "/congreso"], [nombreCorto(d), `/congreso/${d.slug}`]]),
        { "@type": "Person", name: nombreCorto(d), ...(d.conocido ? { alternateName: d.nombre } : {}), url: `${SITE.url}/congreso/${d.slug}`, jobTitle: visible ?? "Miembro del Congreso de los Diputados", worksFor: { "@type": "GovernmentOrganization", name: "Congreso de los Diputados" } },
      ]} />
    </div>
  );
}
