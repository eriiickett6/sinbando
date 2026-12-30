import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { Insignia } from "@/components/Insignia";
import { PARTIDOS_PROGRAMA } from "@/lib/data/programas";
import { noticiasPublicadas } from "@/lib/noticias";
import { BarraEstados } from "@/components/BarraEstados";
import { Contador } from "@/components/Contador";
import { GraficoDeuda } from "@/components/GraficoDeuda";
import { Hemiciclo, LeyendaEscanos } from "@/components/Hemiciclo";
import { Sello } from "@/components/Sello";
import { TarjetaCaso } from "@/components/TarjetaCaso";
import { VideoVertical } from "@/components/VideoVertical";
import { videoDeCaso } from "@/lib/videos";
import { TiraEstados } from "@/components/BarraEstados";
import {
  estadosPorPartido,
  recuentoPorEstado,
  todasLasPersonas,
  todosLosCasos,
  ultimosMovimientos, ultimaActualizacion } from "@/lib/consultas";
import { DEUDA_FUENTE, DEUDA_TOTAL } from "@/lib/data/deuda";
import { CONGRESO_2026 } from "@/lib/data/pactos";
import { PARTIDOS } from "@/lib/data/partidos";
import { fechaLarga } from "@/lib/formato";
import { clienteServicio } from "@/lib/sesion";
import { votacionesCongreso } from "@/lib/datos";
import { BarraVoto } from "@/components/Graficos";
import { resultadoDe } from "@/lib/votaciones";

export default function Portada() {
  const participar = clienteServicio() !== null;
  const ultimasNoticias = noticiasPublicadas().slice(0, 4);
  const ultimasVotaciones = (votacionesCongreso()?.votaciones ?? []).filter((v) => v.titulo).slice(0, 4);
  const casos = todosLosCasos();
  const recuento = recuentoPorEstado();
  const personas = todasLasPersonas();
  const movimientos = ultimosMovimientos(7);
  // En la hoja del expediente: un caso de cada estado distinto, para que se vea la variedad
  const vistos = new Set<string>();
  const portadaCasos = casos.filter((c) => (vistos.has(c.estado) ? false : vistos.add(c.estado))).slice(0, 6);
  const conVideo = [...casos]
    .sort((a, b) => b.actualizado.localeCompare(a.actualizado) || a.titulo.localeCompare(b.titulo, "es"))
    .map((c) => ({ caso: c, video: videoDeCaso(c.slug) }))
    .filter((x) => x.video)
    .slice(0, 4);
  const destacados = [...casos].sort((a, b) => b.actualizado.localeCompare(a.actualizado)).slice(0, 6);

  return (
    <>
      <section className="heroe" aria-labelledby="titulo-portada">
        <div className="contenedor">
          <div className="heroe-texto">
            <h1 id="titulo-portada">Lo bueno y lo malo de todos.</h1>
            <span className="heroe-sello">Con papeles</span>
            <p>
              Casos de corrupción, deuda y pactos de todos los partidos. Cada dato lleva su sentencia o su documento
              oficial, y cada caso dice en qué punto está: condenado, en juicio o archivado.
            </p>
            <div className="heroe-acciones">
              <Link className="boton boton-claro" href="/casos">
                Ver los {casos.length} casos
              </Link>
              <Link className="boton boton-fantasma" href="/como-funciona">
                Cómo leer un caso
              </Link>
            </div>
          </div>

          <div className="expediente" aria-label="Muestra de casos con su estado">
            <div className="hoja hoja-1" aria-hidden="true" />
            <div className="hoja hoja-2" aria-hidden="true" />
            <div className="hoja hoja-3">
              <header>
                <span>Expediente Sin Bando</span>
                <span>{fechaLarga(ultimaActualizacion())}</span>
              </header>
              <ol>
                {portadaCasos.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/casos/${c.slug}`}>{c.titulo}</Link>
                    <Sello estado={c.estado} />
                  </li>
                ))}
              </ol>
              <footer>Un caso de cada situación judicial. Pulsa en cualquiera para ver la ficha.</footer>
            </div>
          </div>
        </div>
      </section>

      <section className="cifras-banda" aria-label="Sin Bando en cifras">
        <div className="contenedor">
          <dl>
            <div>
              <dt>casos documentados</dt>
              <dd><Contador valor={casos.length} /></dd>
            </div>
            <div>
              <dt>personas con su situación judicial</dt>
              <dd><Contador valor={personas.length} /></dd>
            </div>
            <div>
              <dt>partidos con fichas</dt>
              <dd><Contador valor={PARTIDOS.length} /></dd>
            </div>
            <div>
              <dt>millones de euros de deuda autonómica</dt>
              <dd><Contador valor={DEUDA_TOTAL.ccaaMillones} /></dd>
            </div>
          </dl>
        </div>
      </section>

      <nav className="contenedor tira-partidos" aria-label="Partidos">
        <span>Ver por partido:</span>
        {PARTIDOS_PROGRAMA.filter((p) => p.slug).map((p) => (
          <Link key={p.id} href={`/partidos/${p.slug}`} className="insignia-enlace" title={p.nombre}>
            <Insignia clave={p.clave} siglas={p.id} />
          </Link>
        ))}
        <Link href="/partidos">Todos</Link>
      </nav>

      {ultimasNoticias.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-noticias">
          <div className="contenedor">
            <div className="seccion-cabeza">
              <div>
                <h2 id="titulo-noticias">Últimas noticias</h2>
                <p>De tribunales, Gobierno y prensa, sin opinión y con la fuente enlazada. Redactadas con IA.</p>
              </div>
              <Link className="enlace-flecha" href="/noticias">
                Todas las noticias
              </Link>
            </div>
            <ol className="lista-noticias portada-noticias">
              {ultimasNoticias.map((n) => (
                <li key={n.slug}>
                  <p className="noticia-meta">
                    <span className="noticia-tipo" data-tipo={n.tipo}>{n.tipo === "oficial" ? "Fuente oficial" : "Resumen de prensa"}</span>
                  </p>
                  <h3>
                    <Link href={`/noticias/${n.slug}`}>{n.titulo}</Link>
                  </h3>
                  <p>{n.entradilla}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <div className="contenedor">
        <Anuncio hueco="horizontal" />
      </div>

      <section className="seccion" aria-labelledby="titulo-casos">
        <div className="contenedor">
          <div className="seccion-cabeza revelar">
            <div>
              <h2 id="titulo-casos">En qué punto está cada caso</h2>
              <p>Cada color es una situación judicial. Pulsa en una para ver solo esos casos.</p>
            </div>
            <Link className="enlace-flecha" href="/casos">
              Todos los casos y filtros
            </Link>
          </div>
          <BarraEstados datos={recuento} />
          <ul className="casos revelar">
            {destacados.map((c) => (
              <TarjetaCaso key={c.slug} caso={c} />
            ))}
          </ul>
        </div>
      </section>

      {conVideo.length > 0 && (
        <section className="seccion seccion-gris" aria-labelledby="titulo-videos">
          <div className="contenedor">
            <div className="seccion-cabeza revelar">
              <div>
                <h2 id="titulo-videos">Cada caso en menos de un minuto</h2>
                <p>Vídeos cortos con lo esencial: qué pasó, quién está implicado y en qué punto está.</p>
              </div>
              <Link className="enlace-flecha" href="/videos">
                Todos los vídeos
              </Link>
            </div>
            <ul className="galeria-videos galeria-portada">
              {conVideo.map(({ caso, video }) => (
                <li key={caso.slug}>
                  <VideoVertical mp4={video!.mp4} poster={video!.poster} titulo={caso.titulo} />
                  <div className="galeria-texto">
                    <h3>
                      <Link href={`/casos/${caso.slug}`}>{caso.titulo}</Link>
                    </h3>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="seccion seccion-noche" aria-labelledby="titulo-movimientos">
        <div className="contenedor">
          <div className="seccion-cabeza revelar">
            <div>
              <h2 id="titulo-movimientos">Últimos movimientos en los tribunales</h2>
              <p>Sentencias, juicios e imputaciones más recientes de todos los casos.</p>
            </div>
          </div>
          <ol className="movimientos">
            {movimientos.map((m) => (
              <li key={m.caso.slug + m.fecha} className="revelar" data-estado={m.estado}>
                <time dateTime={m.fecha}>{fechaLarga(m.fecha)}</time>
                <div>
                  <Link href={`/casos/${m.caso.slug}`}>{m.caso.titulo}</Link>
                  <p>{m.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-instituciones">
        <div className="contenedor">
          <div className="seccion-cabeza revelar">
            <div>
              <h2 id="titulo-instituciones">Quién te gobierna y qué vota</h2>
              <p>Tu ayuntamiento, tus diputados y cada votación del Congreso, con datos oficiales que se actualizan cada noche.</p>
            </div>
          </div>
          <div className="portada-instituciones">
            <form className="buscador-lista" action="/municipios" role="search">
              <label htmlFor="q-municipio">Busca tu pueblo o ciudad</label>
              <div>
                <input id="q-municipio" name="q" type="search" placeholder="Nombre del municipio" />
                <button className="boton" type="submit">
                  Buscar
                </button>
              </div>
              <p className="nota">
                O mira <Link href="/gobiernos">quién gobierna dónde</Link>, <Link href="/congreso">cuánto cobran los diputados de tu provincia</Link> y los{" "}
                <Link href="/parlamentos">parlamentos autonómicos</Link>.
              </p>
              <p className="nota">
                ¿Con qué grupo coincides tú? <Link href="/test">Haz el test con 15 votaciones reales</Link>.
              </p>
            </form>
            <div>
              <h3 className="portada-subtitulo">Últimas votaciones del Congreso</h3>
              <ol className="lista-votaciones compacta">
                {ultimasVotaciones.map((v) => (
                  <li key={v.id}>
                    <div className="votacion-meta">
                      <time dateTime={v.fecha}>{fechaLarga(v.fecha)}</time>
                      <span className="resultado" data-aprobada={v.aprobada}>
                        {resultadoDe(v)}
                      </span>
                    </div>
                    <h3>
                      <Link href={`/votaciones/${v.id}`}>{v.titulo || v.encabezado}</Link>
                    </h3>
                    <BarraVoto totales={v.totales} />
                  </li>
                ))}
              </ol>
              <p className="nota">
                <Link href="/votaciones">Todas las votaciones</Link> · <Link href="/leyes">Leyes aprobadas y derogadas</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="seccion banda-guia" aria-labelledby="titulo-guia">
        <div className="contenedor">
          <div>
            <h2 id="titulo-guia">Entra en el Congreso</h2>
            <p>350 diputados en 3D. Recorre cómo se elige al presidente o decide tú qué vota cada partido y mira si salen los números.</p>
          </div>
          <div className="heroe-acciones">
            <Link className="boton boton-claro" href="/pactometro">Abrir el pactómetro</Link>
            <Link className="boton boton-fantasma" href="/investidura-feijoo">Investidura: fecha y votos</Link>
            <Link className="boton boton-fantasma" href="/como-se-elige-presidente">Ver los seis pasos</Link>
          </div>
        </div>
      </section>

      <section className="seccion seccion-participa" aria-labelledby="titulo-participa">
        <div className="contenedor">
          <h2 id="titulo-participa">{participar ? "Opina, debate y vigila a tu ayuntamiento" : "Compara, vota y vigila a tu ayuntamiento"}</h2>
          <ul className="tarjetas-info">
            {participar && (
              <>
                <li>
                  <h3>Tu opinión en cada ficha</h3>
                  <p>Cada caso, votación, partido y ayuntamiento tiene su votación y su debate. Di qué habrías votado tú.</p>
                </li>
                <li>
                  <h3>Foro con normas</h3>
                  <p>Debate con argumentos: se critica todo, pero sin insultos. <Link href="/foro">Entrar al foro</Link>.</p>
                </li>
              </>
            )}
            {!participar && (
              <>
                <li>
                  <h3>Test de votaciones</h3>
                  <p>Di qué habrías votado tú en el Congreso y mira con qué grupos coincides. <Link href="/test">Hacer el test</Link>.</p>
                </li>
                <li>
                  <h3>Qué te da cada partido</h3>
                  <p>Las propuestas de los programas según tu situación. <Link href="/programas">Comparar programas</Link>.</p>
                </li>
              </>
            )}
            <li>
              <h3>Tu municipio</h3>
              <p>Los 8.132 ayuntamientos, sus contratos y sus distritos. <Link href="/municipios">Busca el tuyo</Link>.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-partidos">
        <div className="contenedor">
          <div className="seccion-cabeza revelar">
            <div>
              <h2 id="titulo-partidos">Partidos</h2>
              <p>
                Que un partido tenga menos fichas no significa que esté limpio: puede que aún no hayamos documentado sus
                casos.
              </p>
            </div>
            <Link className="enlace-flecha" href="/metodologia">
              Cómo elegimos los casos
            </Link>
          </div>
          <ul className="partidos revelar">
            {PARTIDOS.map((p) => {
              const datos = estadosPorPartido(p.slug);
              const total = datos.reduce((s, d) => s + d.total, 0);
              return (
                <li key={p.slug} className="partido">
                  <Link href={`/partidos/${p.slug}`}>{p.siglas}</Link>
                  <p>{total === 1 ? "1 caso" : `${total} casos`}</p>
                  <TiraEstados datos={datos} alto={8} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="seccion seccion-noche" aria-labelledby="titulo-deuda">
        <div className="contenedor deuda-grid">
          <div className="revelar">
            <h2 id="titulo-deuda">Lo que deben las comunidades</h2>
            <p className="cifra-gigante">
              <Contador valor={DEUDA_TOTAL.ccaaMillones} /> <small>millones de euros</small>
            </p>
            <p>
              Es el {DEUDA_TOTAL.ccaaPctPib.toLocaleString("es-ES")} % del PIB de España. La ley fija un máximo del{" "}
              {DEUDA_TOTAL.limiteLegalPct} % por comunidad y solo cinco lo cumplen. Datos del Banco de España,{" "}
              {DEUDA_FUENTE.periodo}.
            </p>
            <Link href="/comunidades">Ver todas las cifras</Link>
          </div>
          <GraficoDeuda />
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-congreso">
        <div className="contenedor hemiciclo-bloque">
          <Hemiciclo />
          <div className="revelar">
            <h2 id="titulo-congreso">El Congreso que sale del 29-N</h2>
            <p>
              Reparto de los 350 escaños, con el voto exterior ya contado. Hacen falta {CONGRESO_2026.mayoria} para gobernar con mayoría
              absoluta.
            </p>
            <LeyendaEscanos />
            <p className="aviso">
              <Link href="/negociacion">Qué se sabe de la negociación entre PP y Vox</Link> · <Link href="/programas">Qué te da y qué te quita cada partido</Link> · <Link href="/pactos">Todos los pactos desde 2023</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
