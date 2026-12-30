import type { Metadata } from "next";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Insignia } from "@/components/Insignia";
import { ciudadConDistritos } from "@/lib/data/distritos";
import { fechaLarga, numero } from "@/lib/formato";
import { contratosMunicipales } from "@/lib/datos";
import { ContratosMunicipio } from "@/components/ContratosMunicipio";

const norma = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Params = Promise<{ id: string; slug: string }>;

async function buscar(params: Params) {
  const { id, slug } = await params;
  const ciudad = ciudadConDistritos(id);
  const distrito = ciudad?.distritos.find((d) => d.slug === slug);
  return ciudad && distrito ? { ciudad, distrito } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await buscar(params);
  if (!r) return { title: "Distrito no encontrado" };
  return {
    title: `${r.distrito.nombre} (${r.ciudad.ciudad}): quién lo gobierna y qué aprueba`,
    description: `Quién gobierna el distrito de ${r.distrito.nombre}, cómo funciona su ${r.ciudad.organo} y qué ha aprobado.`,
  };
}

export default async function PaginaDistrito({ params }: { params: Params }) {
  const r = await buscar(params);
  if (!r) notFound();
  const { ciudad, distrito: d } = r;
  const det = d.detalle;
  const datosContratos = contratosMunicipales();
  const patron = new RegExp(`distri[a-z]* (de |d')?(l'|la |les |el )?${norma(d.nombre).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
  const contratos = datosContratos?.municipios[ciudad.ine]?.filter((c) => patron.test(norma(c.organo)));
  const otros = ciudad.distritos.filter((x) => x.slug !== d.slug);

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/municipios">Ayuntamientos</Link></li>
          <li><Link href={`/municipios/${ciudad.ine}`}>{ciudad.ciudad}</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{d.nombre}</h1>
        <p>
          Distrito {d.numero} de {ciudad.ciudad}. No es un ayuntamiento propio: depende del Ayuntamiento de {ciudad.ciudad} y tiene su{" "}
          {ciudad.organo}.
        </p>
      </header>
      <div className="dos-columnas">
        <div>
          {det ? (
            <>
              <section className="bloque" aria-labelledby="t-gobierno">
                <h2 id="t-gobierno">Quién lo gobierna</h2>
                <ul className="cifras-partidos">
                  <li data-partido={det.regidor.clave}>
                    <Insignia clave={det.regidor.clave} siglas={det.regidor.partido} />
                    <strong>{det.regidor.nombre}</strong>
                    <span className="cifra-detalle">Regidor del distrito, nombrado por la alcaldía. Dirige el gobierno del distrito.</span>
                  </li>
                  <li data-partido={det.presidencia.clave}>
                    <Insignia clave={det.presidencia.clave} siglas={det.presidencia.partido} />
                    <strong>{det.presidencia.nombre}</strong>
                    <span className="cifra-detalle">Presidenta del Consell del Districte. Modera los plenos.</span>
                  </li>
                </ul>
                <p>En el Consell Plenari hay consejeros de: {det.grupos.join(", ")}.</p>
              </section>
              <section className="bloque" aria-labelledby="t-pleno">
                <h2 id="t-pleno">Último pleno: {fechaLarga(det.pleno.fecha)}</h2>
                <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
                  <table className="tabla">
                    <thead>
                      <tr>
                        <th scope="col">Asunto</th>
                        <th scope="col">Qué pasó</th>
                      </tr>
                    </thead>
                    <tbody>
                      {det.pleno.acuerdos.map((a) => (
                        <tr key={a.texto}>
                          <th scope="row">{a.texto}</th>
                          <td>{a.resultado}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="nota">
                  Fuente:{" "}
                  <a href={det.pleno.fuente} rel="noopener" target="_blank">
                    acuerdos publicados en la Gaseta Municipal
                  </a>
                  . Las proposiciones de cada grupo y cómo votó cada uno están en las actas del distrito.
                </p>
              </section>
            </>
          ) : (
            <div className="panel">
              <h2>Quién lo gobierna y qué aprueba</h2>
              <p>
                Todavía no hemos documentado este distrito: quién lo preside, su presupuesto y sus últimos acuerdos. Lo iremos añadiendo con sus
                documentos oficiales.
                {d.web && (
                  <>
                    {" "}Mientras, está todo en la{" "}
                    <a href={d.web} rel="noopener" target="_blank">web oficial del distrito</a>.
                  </>
                )}
              </p>
            </div>
          )}
          <ContratosMunicipio contratos={contratos} nombre={`el distrito de ${d.nombre}`} actualizado={datosContratos?.actualizado} />
          <Opinion hilo={`dist-${ciudad.ine}-${d.slug}`} ruta={`/municipios/${ciudad.ine}/distritos/${d.slug}`} pregunta={`¿Cómo valoras la gestión del distrito de ${d.nombre}?`} etiquetas={{ a_favor: "Bien", neutral: "Regular", en_contra: "Mal" }} />
          <Comentarios hilo={`dist-${ciudad.ine}-${d.slug}`} ruta={`/municipios/${ciudad.ine}/distritos/${d.slug}`} titulo={`Vecinos de ${d.nombre}`} invitacion="Cuenta qué funciona y qué no en tu barrio." />
          <section className="bloque" aria-labelledby="t-como">
            <h2 id="t-como">Cómo funciona un distrito en {ciudad.ciudad}</h2>
            <p>{ciudad.explicacion}</p>
            <p className="nota">
              Fuente:{" "}
              <a href={ciudad.fuente.url} rel="noopener" target="_blank">{ciudad.fuente.titulo}</a>.
            </p>
          </section>
        </div>
        <aside>
          {det && (
            <div className="panel">
              <h2>Presupuesto {det.presupuesto.anio}</h2>
              <span className="panel-cifra">{numero(det.presupuesto.euros / 1e6, 1)} M€</span>
              <p>
                Propuesta presentada al Consell Plenari.{" "}
                <a href={det.presupuesto.fuente} rel="noopener" target="_blank">Ver el documento</a>.
              </p>
            </div>
          )}
          {det && (
            <div className="panel">
              <h2>Documentos</h2>
              <ul>
                {det.fuentes.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} rel="noopener" target="_blank">{f.titulo}</a>
                  </li>
                ))}
                {d.web && (
                  <li>
                    <a href={d.web} rel="noopener" target="_blank">Web oficial del distrito</a>
                  </li>
                )}
              </ul>
            </div>
          )}
          <div className="panel">
            <h2>Otros distritos de {ciudad.ciudad}</h2>
            <ul className="lista-compacta">
              {otros.map((o) => (
                <li key={o.slug}>
                  <Link href={`/municipios/${ciudad.ine}/distritos/${o.slug}`}>{o.nombre}</Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
