import type { Metadata } from "next";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";

import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraVoto, Punto } from "@/components/Graficos";
import { votacionCongreso, votacionesCongreso } from "@/lib/datos";
import { familiaDeGrupo, nombreGrupo } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { nombreCorto, paraBuscadores, posicion, resultadoDe } from "@/lib/votaciones";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const v = votacionCongreso((await params).id);
  if (!v) return { title: "Votación no encontrada" };
  const r = v.resumen;
  const t = r.totales;
  const nombre = nombreCorto(r);
  // Una misma ley puede votarse varias veces: la fecha evita títulos repetidos
  const repetida = paraBuscadores(r) && votacionesCongreso()?.votaciones.some((x) => x.id !== r.id && paraBuscadores(x) && nombreCorto(x) === nombre);
  const [a, m, d] = r.fecha.split("-");
  const corto = nombreCorto(r, 60);
  return {
    title: { absolute: `${nombre}: qué votó cada partido${repetida ? ` (${d}/${m}/${a})` : ""}` },
    description: `${corto}${corto.endsWith("…") ? "" : "."} ${resultadoDe(r)} el ${fechaLarga(r.fecha)}: ${t.si} a favor, ${t.no} en contra y ${t.abst} ${t.abst === 1 ? "abstención" : "abstenciones"}.`,
    ...(paraBuscadores(r) ? {} : { robots: { index: false, follow: true } }),
  };
}

const VOTO = { S: "Sí", N: "No", A: "Abstención", X: "No vota" } as Record<string, string>;

export default async function Votacion({ params }: { params: Params }) {
  const v = votacionCongreso((await params).id);
  if (!v) notFound();
  const { resumen: r, votos } = v;
  const grupos = Object.entries(r.grupos ?? {}).sort((a, b) => b[1].S + b[1].N + b[1].A + b[1].X - (a[1].S + a[1].N + a[1].A + a[1].X));
  const porGrupo = new Map<string, typeof votos>();
  for (const x of votos) porGrupo.set(x.grupo, [...(porGrupo.get(x.grupo) ?? []), x]);

  return (
    <div className="contenedor pagina votacion-ficha">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/votaciones">Votaciones</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <p className="votacion-meta">
          <time dateTime={r.fecha}>{fechaLarga(r.fecha)}</time>
          <span>{r.encabezado.replace(/\.$/, "")}</span>
          {r.expediente && <span>Expediente {r.expediente}</span>}
        </p>
        <h1>{r.titulo || r.encabezado}</h1>
        {r.subtitulo && <p>{r.subtitulo}</p>}
        <p className="resultado resultado-grande" data-aprobada={r.aprobada}>
          {resultadoDe(r)}
        </p>
      </header>

      <section aria-labelledby="t-totales" className="bloque">
        <h2 id="t-totales">El resultado</h2>
        <BarraVoto totales={r.totales} alto={14} />
        <dl className="totales-votacion">
          <div><dt>A favor</dt><dd>{r.totales.si}</dd></div>
          <div><dt>En contra</dt><dd>{r.totales.no}</dd></div>
          <div><dt>Abstenciones</dt><dd>{r.totales.abst}</dd></div>
          <div><dt>No votan</dt><dd>{r.totales.novotan}</dd></div>
        </dl>
      </section>

      {grupos.length > 0 && (
        <section aria-labelledby="t-grupos" className="bloque">
          <h2 id="t-grupos">Qué votó cada grupo</h2>
          <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">Grupo</th>
                  <th scope="col">Posición</th>
                  <th scope="col">Sí</th>
                  <th scope="col">No</th>
                  <th scope="col">Abst.</th>
                  <th scope="col">No vota</th>
                </tr>
              </thead>
              <tbody>
                {grupos.map(([g, c]) => (
                  <tr key={g}>
                    <th scope="row">
                      <Punto color={familiaDeGrupo(g).color} /> {nombreGrupo(g)}
                    </th>
                    <td>
                      <b>{posicion(c)}</b>
                    </td>
                    <td>{c.S}</td>
                    <td>{c.N}</td>
                    <td>{c.A}</td>
                    <td>{c.X}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {votos.length > 0 ? (
        <section aria-labelledby="t-diputados" className="bloque">
          <h2 id="t-diputados">Qué votó cada diputado</h2>
          <div className="votos-diputados">
            {[...porGrupo.entries()].map(([g, lista]) => (
              <details key={g}>
                <summary>
                  <Punto color={familiaDeGrupo(g).color} /> {nombreGrupo(g)} <span>{lista.length}</span>
                </summary>
                <ul>
                  {lista.map((d) => (
                    <li key={d.nombre} data-voto={d.voto}>
                      <span>{d.nombre}</span>
                      <b>{VOTO[d.voto] ?? d.voto}</b>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      ) : (
        <p className="nota">Esta votación no tiene voto nominal publicado (por ejemplo, votaciones secretas o por asentimiento).</p>
      )}

      <Opinion hilo={`vot-${r.id.toLowerCase()}`} ruta={`/votaciones/${r.id}`} pregunta="¿Y tú qué habrías votado?" etiquetas={{ a_favor: "A favor", neutral: "Abstención", en_contra: "En contra" }} />
      <Comentarios hilo={`vot-${r.id.toLowerCase()}`} ruta={`/votaciones/${r.id}`} titulo="Debate" />

      <section className="bloque fuentes-votacion">
        <h2>Fuente</h2>
        <ul>
          {v.fuente && (
            <li>
              <a href={v.fuente} rel="noopener">
                Datos oficiales de esta votación (JSON del Congreso)
              </a>
            </li>
          )}
          {r.expediente && (
            <li>
              <a
                href={`https://www.congreso.es/busqueda-de-iniciativas?p_p_id=iniciativas&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&_iniciativas_mode=mostrarDetalle&_iniciativas_legislatura=${v.legislatura}&_iniciativas_id=${r.expediente}`}
                rel="noopener"
              >
                Ficha de la iniciativa {r.expediente} en el Congreso
              </a>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
