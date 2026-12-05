import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sello } from "@/components/Sello";
import { casoPorSlug, partidoPorSlug } from "@/lib/consultas";
import { ESTADOS } from "@/lib/estado";
import { fechaLarga } from "@/lib/formato";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const caso = casoPorSlug((await params).slug);
  if (!caso) return {};
  return {
    title: `${caso.titulo}: ${ESTADOS[caso.estado].etiqueta.toLowerCase()}`,
    description: caso.entradilla,
    alternates: { canonical: `/casos/${caso.slug}` },
    openGraph: { title: caso.titulo, description: caso.entradilla, type: "article" },
  };
}

export default async function FichaCaso({ params }: { params: Params }) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();

  return (
    <article className="contenedor">
      <nav className="miga" aria-label="Estás aquí">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/casos">Casos</Link></li>
          <li aria-current="page">{caso.titulo}</li>
        </ol>
      </nav>

      <header className="ficha-cabeza">
        <h1>{caso.titulo}</h1>
        <Sello estado={caso.estado} grande />
        <p className="estado-explicado">{ESTADOS[caso.estado].explicacion}</p>
        <p className="entradilla">{caso.entradilla}</p>
      </header>

      <div className="ficha">
        <div className="ficha-texto">
          <section aria-labelledby="t-resumen">
            <h2 id="t-resumen">Qué pasó</h2>
            {caso.resumen.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>

          {caso.probado.length > 0 && (
            <section aria-labelledby="t-probado">
              <h2 id="t-probado">Lo que dicen los tribunales</h2>
              <ul>
                {caso.probado.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          {caso.pendiente.length > 0 && (
            <section aria-labelledby="t-pendiente">
              <h2 id="t-pendiente">Lo que falta por decidir</h2>
              <ul>
                {caso.pendiente.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="t-personas">
            <h2 id="t-personas">Personas y su situación</h2>
            <div className="tabla-scroll">
              <table>
                <caption className="sr">Situación judicial de cada persona en el caso {caso.titulo}</caption>
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {caso.personas.map((p) => (
                    <tr key={p.nombre}>
                      <th scope="row">
                        {p.nombre}
                        <br />
                        <span className="tipo-fuente">{p.papel}</span>
                      </th>
                      <td><Sello estado={p.estado} /></td>
                      <td>{p.detalle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="t-cronologia">
            <h2 id="t-cronologia">Cronología</h2>
            <ol className="cronologia">
              {caso.hitos.map((h) => (
                <li key={h.fecha + h.texto}>
                  <time dateTime={h.fecha}>{fechaLarga(h.fecha)}</time>
                  {h.texto}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="t-defensa">
            <h2 id="t-defensa">La otra versión</h2>
            <p className="defensa">{caso.defensa}</p>
          </section>

          <section aria-labelledby="t-fuentes">
            <h2 id="t-fuentes">Documentos y fuentes</h2>
            <ul className="fuentes">
              {caso.fuentes.map((f) => (
                <li key={f.url}>
                  <a href={f.url} rel="noopener noreferrer nofollow" target="_blank">
                    {f.titulo}
                    <span className="sr"> (se abre en otra pestaña)</span>
                  </a>{" "}
                  <span className="tipo-fuente">{f.tipo === "oficial" ? "Documento oficial" : "Prensa"}</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="aviso">
            Revisado el {fechaLarga(caso.actualizado)}. ¿Ves un error o eres parte del caso?{" "}
            <Link href={`/rectificar?caso=${caso.slug}`}>Pide una rectificación</Link>.
          </p>
        </div>

        <aside className="datos" aria-label="Datos del caso">
          <dl>
            {caso.dinero && (
              <>
                <dt>Dinero</dt>
                <dd>
                  <span className="cifra">{caso.dinero.cifra}</span>
                  <br />
                  {caso.dinero.explicacion}
                </dd>
              </>
            )}
            <dt>Partido</dt>
            <dd>
              {caso.partidos.map((s, i) => {
                const p = partidoPorSlug(s);
                return (
                  <span key={s}>
                    {i > 0 && ", "}
                    <Link href={`/partidos/${s}`}>{p?.siglas ?? s}</Link>
                  </span>
                );
              })}
              <br />
              {caso.relacionPartido}
            </dd>
            <dt>Tribunal</dt>
            <dd>{caso.tribunal}</dd>
            <dt>Periodo de los hechos</dt>
            <dd>{caso.periodo}</dd>
          </dl>
        </aside>
      </div>
    </article>
  );
}
