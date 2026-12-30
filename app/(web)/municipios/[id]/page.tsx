import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";

import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraReparto, Punto } from "@/components/Graficos";
import { contratosMunicipales, idMunicipio, municipioPorId, municipios } from "@/lib/datos";
import { ContratosMunicipio } from "@/components/ContratosMunicipio";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { Tarjetas } from "@/components/Contexto";
import { AUTONOMIAS, PARLAMENTOS } from "@/lib/data/gobiernos";
import { MUNICIPALES_2023 } from "@/lib/data/instituciones";
import { ciudadConDistritos } from "@/lib/data/distritos";

const norma = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const m = municipioPorId((await params).id);
  if (!m) return { title: "Municipio no encontrado" };
  const contratos = m.ine ? contratosMunicipales()?.municipios[m.ine]?.length ?? 0 : 0;
  // Sin cargos ni contratos la página es casi igual en miles de pueblos: no se ofrece a los buscadores hasta que tenga datos
  const vacia = m.cargos.length === 0 && contratos === 0 && !ciudadConDistritos(m.ine);
  return {
    ...(vacia ? { robots: { index: false, follow: true } } : {}),
    title: m.cargos.length ? `Alcalde de ${m.nombre}, concejales y contratos` : `Ayuntamiento de ${m.nombre}: contratos y plenos`,
    description: `Ayuntamiento de ${m.nombre} (${m.provincia}): ${m.cargos.length ? "alcalde, partido y concejales" : "contratos, comunidad"} y dónde se publica lo que aprueba.`,
  };
}

export default async function Municipio({ params }: { params: Params }) {
  const m = municipioPorId((await params).id);
  if (!m) notFound();
  const actualizado = municipios()?.actualizado;
  const porLista = new Map<string, number>();
  for (const c of m.cargos) porLista.set(c.partido || "Sin lista", (porLista.get(c.partido || "Sin lista") ?? 0) + 1);
  const partes = [...porLista.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => ({ nombre: p, valor: n, color: familiaDe(p).color }));
  const orden = (c: string) => (/^alcald|^presidente/i.test(c) ? 0 : /teniente/i.test(c) ? 1 : 2);
  const cargos = [...m.cargos].sort((a, b) => orden(a.cargo) - orden(b.cargo) || a.partido.localeCompare(b.partido, "es"));
  const fam = familiaDe(m.alcalde?.partido);
  const comunidad = AUTONOMIAS.find((a) => norma(a.nombre) === norma(m.ccaa) || norma(m.ccaa).includes(norma(a.nombre)));
  const parlamento = comunidad && PARLAMENTOS.find((x) => x.comunidad === comunidad.slug);
  const conDistritos = ciudadConDistritos(m.ine);
  const vecinos = (municipios()?.municipios ?? []).filter((x) => x.provincia === m.provincia && x.nombre !== m.nombre);

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/municipios">Ayuntamientos</Link></li>
          <li><Link href={`/municipios?provincia=${encodeURIComponent(m.provincia)}`}>{m.provincia}</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{m.nombre}</h1>
        <p>
          {m.provincia}
          {m.ccaa ? `, ${m.ccaa}` : ""}.{m.ine ? ` Código INE ${m.ine}.` : ""}
          {m.cargos.length > 0 && ` ${m.cargos.length} cargos electos.`}
        </p>
      </header>
      <div className="dos-columnas">
      <div>
      {m.cargos.length === 0 && (
        <div className="panel">
          <h2>Alcalde y concejales</h2>
          <p>
            Todavía no tenemos los cargos de {m.nombre}. Se cargan del registro del Ministerio de Política Territorial, que ahora está en
            mantenimiento; aparecerán aquí en cuanto vuelva. Mientras, puedes consultarlo en el{" "}
            <a href="https://concejales.redsara.es/consulta/" rel="noopener" target="_blank">registro oficial de cargos locales</a>.
          </p>
          <p>
            Las próximas elecciones municipales son el {fechaLarga(MUNICIPALES_2023.proximas)}.
          </p>
        </div>
      )}

      {m.alcalde && (
        <section className="tarjeta-alcalde" aria-label="Alcaldía">
          <p>Gobierna</p>
          <strong>{m.alcalde.nombre}</strong>
          <span>
            <Punto color={fam.color} /> {m.alcalde.cargo}, {m.alcalde.partido}
            {fam.partido && (
              <>
                {" · "}
                <Link href={`/partidos/${fam.partido}`}>ficha del partido</Link>
              </>
            )}
          </span>
        </section>
      )}

      {m.cargos.length > 0 && (<>
      <section className="bloque" aria-labelledby="t-pleno">
        <h2 id="t-pleno">Así está repartido el pleno</h2>
        <BarraReparto partes={partes} etiqueta="Concejales por lista" />
      </section>

      <section className="bloque" aria-labelledby="t-concejales">
        <h2 id="t-concejales">Concejales</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Cargo</th>
                <th scope="col">Lista</th>
              </tr>
            </thead>
            <tbody>
              {cargos.map((c, i) => (
                <tr key={c.nombre + i}>
                  <th scope="row">{c.nombre}</th>
                  <td>{c.cargo}</td>
                  <td>
                    <Punto color={familiaDe(c.partido).color} /> {c.partido}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      </>)}

      <ContratosMunicipio contratos={m.ine ? contratosMunicipales()?.municipios[m.ine] : undefined} nombre={`el Ayuntamiento de ${m.nombre}`} actualizado={contratosMunicipales()?.actualizado} />

      {conDistritos && (
        <section className="bloque" aria-labelledby="t-distritos">
          <h2 id="t-distritos">Los {conDistritos.distritos.length} distritos de {m.nombre}</h2>
          <p>{conDistritos.explicacion}</p>
          <ul className="rejilla-provincias">
            {conDistritos.distritos.map((d) => (
              <li key={d.slug}>
                <Link href={`/municipios/${m.ine}/distritos/${d.slug}`}>{d.nombre}</Link>
                <span>{d.detalle ? `Regidor: ${d.detalle.regidor.nombre} (${d.detalle.regidor.partido})` : `Distrito ${d.numero}`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Anuncio hueco="articulo" />
      {m.ine && (
        <>
          <Opinion hilo={`mun-${m.ine}`} ruta={`/municipios/${m.ine}`} pregunta={`¿Cómo valoras la gestión del Ayuntamiento de ${m.nombre}?`} etiquetas={{ a_favor: "Bien", neutral: "Regular", en_contra: "Mal" }} />
          <Comentarios hilo={`mun-${m.ine}`} ruta={`/municipios/${m.ine}`} titulo={`Vecinos de ${m.nombre}`} invitacion="Cuenta qué funciona y qué no en tu municipio: obras, limpieza, transporte, ayudas…" />
        </>
      )}

      <Tarjetas titulo={`Qué aprueba el ayuntamiento de ${m.nombre} y dónde verlo`} items={MUNICIPALES_2023.dondeSePublica} />
      <p className="nota">
        No hay un registro común con los acuerdos de los {MUNICIPALES_2023.municipios.toLocaleString("es-ES")} plenos municipales: cada
        ayuntamiento los publica por su cuenta. Enlaces útiles:{" "}
        {MUNICIPALES_2023.enlaces.map((e, i) => (
          <span key={e.url}>
            {i > 0 && " · "}
            <a href={e.url} rel="noopener" target="_blank">{e.titulo}</a>
          </span>
        ))}
        .
      </p>
      {m.cargos.length > 0 && (
        <p className="nota">
          Fuente de los cargos: Ministerio de Política Territorial, mandato 2023-2027
          {actualizado ? `, descargada el ${fechaLarga(actualizado.slice(0, 10))}` : ""}.
        </p>
      )}
      </div>
      <aside>
        {comunidad && (
          <div className="panel">
            <h2>Gobierno de {comunidad.nombre}</h2>
            <p>
              <Punto color={familia(comunidad.familia).color} /> <strong>{comunidad.presidente}</strong> ({comunidad.siglas})
            </p>
            <p>{comunidad.formula}.</p>
            {parlamento && <p><Link href={`/parlamentos/${parlamento.comunidad}`}>Escaños en el parlamento autonómico</Link></p>}
          </div>
        )}
        <div className="panel">
          <h2>Otros municipios de {m.provincia}</h2>
          <p>{(vecinos.length + 1).toLocaleString("es-ES")} municipios en la provincia.</p>
          <ul className="lista-compacta">
            {vecinos.slice(0, 24).map((v) => (
              <li key={idMunicipio(v)}>
                <Link href={`/municipios/${idMunicipio(v)}`}>{v.nombre}</Link>
              </li>
            ))}
          </ul>
          <p><Link href={`/municipios?provincia=${encodeURIComponent(m.provincia)}`}>Ver todos</Link></p>
        </div>
      </aside>
      </div>
    </div>
  );
}
