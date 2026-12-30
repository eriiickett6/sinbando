import type { Metadata } from "next";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";
import { EDITOR, JsonLd, migas } from "@/components/JsonLd";
import { SITE } from "@/lib/site";

import Link from "next/link";
import { notFound } from "next/navigation";
import { escenasDeCaso } from "@/components/Escenas";
import { Explicador } from "@/components/Explicador";
import { Sello } from "@/components/Sello";
import { Insignia } from "@/components/Insignia";
import { IMPORTES } from "@/lib/data/importes";
import { VideoVertical } from "@/components/VideoVertical";
import { documentalDeCaso, videoDeCaso } from "@/lib/videos";
import { copiaLocal } from "@/lib/documentos";
import { TarjetaCaso } from "@/components/TarjetaCaso";
import { casoPorSlug, partidoPorSlug, todosLosCasos } from "@/lib/consultas";
import { ESTADOS } from "@/lib/estado";
import { eurosCortos, fechaLarga } from "@/lib/formato";
import { diaNoticia, noticiasPublicadas } from "@/lib/noticias";
import type { Estado } from "@/lib/types";

type Params = Promise<{ slug: string }>;

const COLETILLA: Record<Estado, string> = {
  condena_firme: "resumen, condenados y sentencia",
  condena_supremo: "resumen, condenados y sentencia",
  condena_recurrible: "resumen, condenados y sentencia",
  anulada_parcial: "resumen y qué anularon los tribunales",
  pendiente_sentencia: "resumen y cuándo sale la sentencia",
  pendiente_juicio: "resumen, acusados y juicio",
  investigado: "qué se investiga y a quién",
  sancion_administrativa: "qué pasó y qué sanción hubo",
  sobreseido: "qué pasó y por qué se cerró",
  absuelto: "resumen y por qué hubo absolución",
  archivado: "qué pasó y por qué se archivó",
};
const recorta = (t: string, n = 158) => (t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, "").replace(/[,;:.]$/, "")}…`);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const caso = casoPorSlug((await params).slug);
  if (!caso) return {};
  return {
    title: { absolute: `${caso.titulo}: ${COLETILLA[caso.estado]}` },
    description: recorta(caso.entradilla),
    alternates: { canonical: `/casos/${caso.slug}` },
    openGraph: { title: caso.titulo, description: caso.entradilla, type: "article" },
  };
}

export default async function FichaCaso({ params }: { params: Params }) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();
  const relacionados = todosLosCasos()
    .filter((c) => c.slug !== caso.slug && c.partidos.some((p) => caso.partidos.includes(p)))
    .slice(0, 3);
  const noticias = noticiasPublicadas().filter((n) => n.relacionado?.some((r) => r.ruta === `/casos/${caso.slug}`)).slice(0, 5);
  const video = videoDeCaso(caso.slug);
  const documental = documentalDeCaso(caso.slug);
  const importe = IMPORTES.find((i) => i.slug === caso.slug);

  const publicado = caso.hitos.at(-1)?.fecha;
  return (
    <article>
      <JsonLd datos={[
        migas([["Portada", "/"], ["Casos", "/casos"], [caso.titulo, `/casos/${caso.slug}`]]),
        {
          "@type": "Article",
          headline: `${caso.titulo}: ${ESTADOS[caso.estado].etiqueta.toLowerCase()}`,
          description: caso.entradilla,
          inLanguage: "es-ES",
          dateModified: caso.actualizado,
          ...(publicado && publicado.length === 10 ? { datePublished: publicado } : {}),
          author: EDITOR,
          publisher: EDITOR,
          mainEntityOfPage: `${SITE.url}/casos/${caso.slug}`,
          citation: caso.fuentes.map((f) => f.url),
        },
        ...(video ? [{ "@type": "VideoObject", name: caso.titulo, description: caso.entradilla, thumbnailUrl: `${SITE.url}${video.poster ?? "/icon"}`, contentUrl: `${SITE.url}${video.mp4}`, uploadDate: "2026-12-07T00:00:00+01:00" }] : []),
      ]} />
      <div className="ficha-heroe">
        <div className="contenedor">
          <nav className="miga" aria-label="Estás aquí">
            <ol>
              <li><Link href="/">Portada</Link></li>
              <li><Link href="/casos">Casos</Link></li>
              <li aria-current="page">{caso.titulo}</li>
            </ol>
          </nav>
          <div className={video ? "ficha-arriba con-video" : "ficha-arriba"}>
            <header className="ficha-cabeza">
              <h1>{caso.titulo}</h1>
              <Sello estado={caso.estado} grande />
              <p className="estado-explicado">{caso.personas.some((p) => p.estado.startsWith("condena")) ? ESTADOS[caso.estado].explicacion.replace("Nadie está condenado.", "Ya hay condenas en otra pieza del mismo caso.") : ESTADOS[caso.estado].explicacion}</p>
              <p className="entradilla">{caso.entradilla}</p>
              <dl className="ficha-datos">
                <div>
                  <dt>Partidos</dt>
                  <dd className="insignias">
                    {caso.partidos.map((s) => (
                      <Link key={s} href={`/partidos/${s}`} className="insignia-enlace">
                        <Insignia clave={s} siglas={partidoPorSlug(s)?.siglas ?? s} />
                      </Link>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Tribunal</dt>
                  <dd>{caso.tribunal.split(" (")[0]}</dd>
                </div>
                <div>
                  <dt>Periodo</dt>
                  <dd>{caso.periodo}</dd>
                </div>
                <div>
                  <dt>Personas</dt>
                  <dd>{caso.personas.length}</dd>
                </div>
                {importe && (
                  <div>
                    <dt>{importe.firmeza === "firme" ? "Dinero (sentencia firme)" : "Dinero (sin sentencia firme)"}</dt>
                    <dd>
                      {importe.aproximado ? "Unos " : ""}
                      {eurosCortos(importe.euros)}
                    </dd>
                  </div>
                )}
              </dl>
            </header>
            {video && <VideoVertical mp4={video.mp4} poster={video.poster} titulo={caso.titulo} cargar="metadata" />}
          </div>
        </div>
      </div>

      {!video && (
        <section className="contenedor video-caso" aria-labelledby="t-video">
          <h2 id="t-video" className="sr">Vídeo explicativo</h2>
          <Explicador escenas={escenasDeCaso(caso)} titulo={caso.titulo} />
        </section>
      )}

      {documental && (
        <section className="contenedor documental-caso" aria-labelledby="t-documental">
          <h2 id="t-documental">El documental</h2>
          <p>El caso entero, por capítulos: qué pasó, quién es quién, la cronología, el dinero y la versión de la defensa.</p>
          <VideoVertical mp4={documental.mp4} poster={documental.poster} titulo={caso.titulo} horizontal etiqueta="Documental" />
        </section>
      )}

      <div className="contenedor ficha">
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
            {caso.personas.length === 0 ? <p>Por ahora no hay ninguna persona acusada ni imputada de la que se tenga constancia pública.</p> : <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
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
                        <span className="papel-persona">{p.papel}</span>
                      </th>
                      <td><Sello estado={p.estado} /></td>
                      <td>{p.detalle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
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

          {noticias.length > 0 && (
            <section aria-labelledby="t-noticias-caso">
              <h2 id="t-noticias-caso">Noticias de este caso</h2>
              <ul className="lista-simple">
                {noticias.map((n) => (
                  <li key={n.slug}><Link href={`/noticias/${n.slug}`}>{n.titulo}</Link> <span className="nota">{fechaLarga(diaNoticia(n))}</span></li>
                ))}
              </ul>
            </section>
          )}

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
                  </a>
                  <span className="tipo-fuente" data-tipo={f.tipo}>
                    {f.tipo === "oficial" ? "Documento oficial" : "Prensa"}
                    {copiaLocal(f.url) && (
                      <>
                        {" "}
                        <a href={copiaLocal(f.url)}>copia guardada</a>
                      </>
                    )}
                  </span>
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
              {caso.partidos.map((s, i) => (
                <span key={s}>
                  {i > 0 && ", "}
                  <Link href={`/partidos/${s}`}>{partidoPorSlug(s)?.siglas ?? s}</Link>
                </span>
              ))}
              <br />
              {caso.relacionPartido}
            </dd>
            <dt>Tribunal</dt>
            <dd>{caso.tribunal}</dd>
            <dt>Periodo de los hechos</dt>
            <dd>{caso.periodo}</dd>
            <dt>Personas en la ficha</dt>
            <dd>{caso.personas.length}</dd>
          </dl>
        </aside>
      </div>

      <div className="contenedor participar">
        <Opinion hilo={`caso-${caso.slug}`} ruta={`/casos/${caso.slug}`} pregunta="¿Cómo crees que ha actuado la justicia en este caso?" etiquetas={{ a_favor: "Bien", neutral: "No lo sé", en_contra: "Mal" }} />
        <Comentarios hilo={`caso-${caso.slug}`} ruta={`/casos/${caso.slug}`} titulo="Debate" />
      </div>

      {relacionados.length > 0 && (
        <section className="relacionados" aria-labelledby="t-relacionados">
          <div className="contenedor">
            <h2 id="t-relacionados">Otros casos del mismo partido</h2>
            <ul className="casos">
              {relacionados.map((c) => (
                <TarjetaCaso key={c.slug} caso={c} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
