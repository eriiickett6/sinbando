import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraReparto, Punto } from "@/components/Graficos";
import { AUTONOMIAS, PARLAMENTOS } from "@/lib/data/gobiernos";
import { diputadosAutonomicos } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga, numero } from "@/lib/formato";
import { DEUDA_CCAA, DEUDA_FUENTE, DEUDA_TOTAL } from "@/lib/data/deuda";

const norma = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = PARLAMENTOS.find((x) => x.comunidad === slug);
  return p ? { title: `${p.nombre}: diputados`, description: `Cuántos escaños tiene cada partido en ${/^(Parlament|Parlamento) /.test(p.nombre) ? "el" : /^Cortes|^Corts/.test(p.nombre) ? "las" : "la"} ${p.nombre}, quién gobierna, con qué apoyos y cuándo fueron las últimas elecciones.` } : { title: "Parlamento no encontrado" };
}

export default async function Parlamento({ params }: { params: Params }) {
  const { slug } = await params;
  const p = PARLAMENTOS.find((x) => x.comunidad === slug);
  if (!p) notFound();
  const gob = AUTONOMIAS.find((a) => a.slug === slug);
  const datos = diputadosAutonomicos();
  const total = p.reparto.reduce((s, [, n]) => s + n, 0);
  // Wikidata está incompleto en muchos parlamentos: una lista a medias confunde más que ayuda,
  // así que solo se enseña si están localizados al menos el 90 % de los escaños.
  const encontrados = datos?.parlamentos[slug] ?? [];
  const lista = encontrados.length >= total * 0.9 ? encontrados : [];
  const mayoria = Math.floor(total / 2) + 1;
  const deuda = gob ? DEUDA_CCAA.find((d) => norma(d.ccaa).includes(norma(gob.nombre)) || norma(gob.nombre).includes(norma(d.ccaa))) : undefined;
  const ordenado = [...p.reparto].sort((a, b) => b[1] - a[1]);
  const primero = ordenado[0];
  const otros = PARLAMENTOS.filter((x) => x.comunidad !== slug);
  const porPartido = new Map<string, typeof lista>();
  for (const d of lista) {
    const k = d.grupo ?? d.partido ?? "Sin dato";
    porPartido.set(k, [...(porPartido.get(k) ?? []), d]);
  }

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/parlamentos">Parlamentos autonómicos</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{p.nombre}</h1>
        <p>
          {total} escaños. Últimas elecciones: {p.ultimas}.
          {gob && ` Preside ${gob.presidente} (${gob.siglas}). ${gob.formula}.`}
        </p>
      </header>
      <div className="dos-columnas">
      <div>
      <BarraReparto etiqueta={`Escaños en ${p.nombre}`} partes={p.reparto.map(([s, n, f]) => ({ nombre: s, valor: n, color: familia(f).color }))} />

      <section className="bloque" aria-labelledby="t-escanos">
        <h2 id="t-escanos">Escaños por partido</h2>
        <p>
          La mayoría absoluta está en {mayoria} escaños. {primero[0]} es la primera fuerza con {primero[1]}
          {primero[1] >= mayoria ? ", así que gobierna sin necesitar a nadie." : `: le faltan ${mayoria - primero[1]} para la mayoría absoluta.`}
        </p>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table className="tabla tabla-escanos">
            <thead>
              <tr>
                <th scope="col">Partido</th>
                <th scope="col">Escaños</th>
                <th scope="col">% de la cámara</th>
                <th scope="col"><span className="visualmente-oculto">Proporción</span></th>
              </tr>
            </thead>
            <tbody>
              {ordenado.map(([siglas, n, f]) => (
                <tr key={siglas}>
                  <th scope="row">
                    <Punto color={familia(f).color} /> {siglas}
                  </th>
                  <td>{n}</td>
                  <td>{numero((n / total) * 100, 1)} %</td>
                  <td>
                    <svg className="barra-fila" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                      <rect x="0" y="0" width="100" height="8" fill="#e3e7ec" />
                      <rect x="0" y="0" width={(n / primero[1]) * 100} height="8" fill={familia(f).color} />
                    </svg>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bloque" aria-labelledby="t-diputados">
        <h2 id="t-diputados">Diputados</h2>
        {lista.length === 0 ? (
          <p className="nota">
            Todavía no tenemos la lista completa de diputados de este parlamento. Mientras tanto, la oficial está en la{" "}
            <a href={p.web} rel="noopener">
              web del {p.nombre}
            </a>
            .
          </p>
        ) : (
          <>
            <p className="nota">
              {lista.length} de {total} diputados localizados en Wikidata
              {datos ? `, actualizado el ${fechaLarga(datos.actualizado.slice(0, 10))}` : ""}.
              {lista.length < total && " Puede faltar alguien o haber cambios recientes; la lista oficial está en la web del parlamento."}
            </p>
            <div className="provincias-diputados">
              {[...porPartido.entries()]
                .sort((a, b) => b[1].length - a[1].length)
                .map(([g, ds]) => (
                  <section key={g} aria-label={g}>
                    <h3>
                      <span>
                        <Punto color={familiaDe(g).color} /> {g}
                      </span>
                      <span>{ds.length}</span>
                    </h3>
                    <ul>
                      {ds.map((d) => (
                        <li key={d.wikidata}>
                          <Punto color={familiaDe(d.partido ?? g).color} />
                          <span>{d.nombre}</span>
                          {d.partido && d.partido !== g && <em>{d.partido}</em>}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          </>
        )}
      </section>

      <section className="bloque" aria-labelledby="t-votaciones">
        <h2 id="t-votaciones">Votaciones</h2>
        <p>
          Las votaciones de este parlamento se publican en su{" "}
          <a href={p.web} rel="noopener">
            web oficial
          </a>
          , en el diario de sesiones de cada pleno. No hay datos abiertos comunes para todos los parlamentos autonómicos, así que aquí no se
          cargan automáticamente.
        </p>
      </section>
      </div>
      <aside>
        {gob && (
          <div className="panel" data-partido={gob.familia}>
            <h2>Quién gobierna</h2>
            <p>
              <Punto color={familia(gob.familia).color} /> <strong>{gob.presidente}</strong> ({gob.siglas}), presidente desde {gob.desde}.
            </p>
            <p>{gob.formula}.</p>
            <p>
              <strong>Próximas elecciones:</strong> {gob.elecciones === "Sin fecha" ? "sin fecha fijada" : gob.elecciones}.
            </p>
          </div>
        )}
        {deuda && (
          <div className="panel">
            <h2>Deuda de la comunidad</h2>
            <span className="panel-cifra">{numero(deuda.pctPib, 1)} %</span>
            <p>
              del PIB regional, {DEUDA_FUENTE.periodo}. El límite legal es el {DEUDA_TOTAL.limiteLegalPct} %.{" "}
              <Link href="/comunidades">Comparar con las demás</Link>.
            </p>
          </div>
        )}
        <div className="panel">
          <h2>Enlaces</h2>
          <ul>
            <li>
              <a href={p.web} rel="noopener" target="_blank">Web oficial del parlamento</a>
            </li>
            <li><Link href="/gobiernos">Quién gobierna en cada comunidad</Link></li>
            <li><Link href="/pactos">Pactos de gobierno</Link></li>
          </ul>
        </div>
        <div className="panel">
          <h2>Otros parlamentos</h2>
          <ul className="lista-compacta">
            {otros.map((o) => (
              <li key={o.comunidad}>
                <Link href={`/parlamentos/${o.comunidad}`}>{o.nombre}</Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      </div>
    </div>
  );
}
