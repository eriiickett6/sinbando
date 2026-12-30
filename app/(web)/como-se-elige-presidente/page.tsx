import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { Hemiciclo } from "@/components/Hemiciclo";
import { EDITOR, JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { VideoVertical } from "@/components/VideoVertical";
import { PROXIMAS_CITAS } from "@/lib/data/gobiernos";
import { fechaLarga } from "@/lib/formato";
import { GRUPOS_3D } from "@/lib/grupos3d";
import { SITE } from "@/lib/site";
import { videoDeCaso } from "@/lib/videos";
import { Pasos3D } from "./Pasos3D";

const TITULO = "Cómo se elige al presidente del Gobierno en España, paso a paso";
const DESCRIPCION = "La investidura explicada en 3D: qué votas, qué hace el rey, qué es la mayoría absoluta, cuándo basta la simple y qué pasa si nadie la consigue.";
export const metadata: Metadata = { title: TITULO, description: DESCRIPCION, openGraph: { title: TITULO, description: DESCRIPCION, type: "article" } };

const FAQ = [
  { p: "¿Los españoles votan directamente al presidente?", r: "No. En las elecciones generales se vota a diputados y senadores. Los 350 diputados del Congreso son los que eligen al presidente en la votación de investidura." },
  { p: "¿Cuántos votos hacen falta para ser presidente?", r: "En la primera votación, mayoría absoluta: 176 de 350. Si no se alcanza, 48 horas después se repite y basta con más síes que noes." },
  { p: "¿Tiene que ser presidente quien gana las elecciones?", r: "No. Gobierna quien consigue la confianza del Congreso, aunque su partido no sea el más votado." },
  { p: "¿Puede el rey elegir a quien quiera?", r: "El rey propone un candidato después de hablar con los partidos con escaño, a través de la presidencia del Congreso. Quien decide es la votación de los diputados." },
  { p: "¿Qué pasa si nadie consigue la investidura?", r: "Si pasan dos meses desde la primera votación y ningún candidato ha ganado, el rey disuelve las Cortes y se convocan elecciones." },
  { p: "¿Vota el Senado en la investidura?", r: "No. La investidura del presidente del Gobierno es solo cosa del Congreso." },
];

export default function ComoSeElige() {
  const video = videoDeCaso("como-se-elige-presidente");
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Cómo se elige al presidente del Gobierno</h1>
        <p>Tú no votas al presidente. Votas a quien lo elige. Recorre los seis pasos en la sala.</p>
      </header>
      <Pasos3D grupos={GRUPOS_3D}><Hemiciclo /></Pasos3D>

      <div className="dos-columnas bloque">
        <div>
          <section aria-labelledby="t-art">
            <h2 id="t-art">Lo que dice la Constitución</h2>
            <p>Todo está en el artículo 99. Después de cada elección general, y siempre que haga falta cambiar de presidente, el rey consulta a los partidos con representación y propone un candidato por medio de la presidencia del Congreso.</p>
            <p>El candidato presenta su programa y pide la confianza de la Cámara. Con mayoría absoluta, es presidente. Si no la consigue, la misma propuesta se vota de nuevo 48 horas más tarde y entonces vale la mayoría simple.</p>
            <p>La Constitución no pone plazo para que el rey haga las consultas ni para que se celebre la primera votación. El reloj de los dos meses empieza a contar después de esa primera votación.</p>
            <p className="nota">Fuente: <a href="https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a99" rel="noopener" target="_blank">artículo 99 de la Constitución (BOE)</a>.</p>
          </section>
          <Anuncio hueco="articulo" />
          <section className="bloque" aria-labelledby="t-tipos">
            <h2 id="t-tipos">Absoluta, simple y reforzada</h2>
            <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
              <table className="tabla">
                <thead><tr><th scope="col">Mayoría</th><th scope="col">Qué hace falta</th><th scope="col">Para qué se usa</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Simple</th><td>Más síes que noes</td><td>La mayoría de leyes y la segunda votación de investidura</td></tr>
                  <tr><th scope="row">Absoluta</th><td>176 de 350</td><td>Primera votación de investidura, moción de censura y leyes orgánicas</td></tr>
                  <tr><th scope="row">Tres quintos</th><td>210 de 350</td><td>Reformar la Constitución por la vía ordinaria y elegir a magistrados del Constitucional</td></tr>
                  <tr><th scope="row">Dos tercios</th><td>234 de 350</td><td>Reformar las partes más protegidas de la Constitución</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <aside>
          <div className="panel">
            <h2>Ahora mismo</h2>
            <ul>{PROXIMAS_CITAS.slice(0, 2).map((c) => <li key={c.fecha}><strong>{c.fecha.length > 7 ? fechaLarga(c.fecha) : "Enero de 2027"}:</strong> {c.texto}</li>)}</ul>
            <p><Link href="/negociacion">Cómo va la negociación entre PP y Vox</Link></p>
          </div>
          {video && <VideoVertical mp4={video.mp4} poster={video.poster} titulo="Cómo se elige al presidente" />}
          <div className="panel">
            <h2>Sigue</h2>
            <ul>
              <li><Link href="/pactometro">Pactómetro: haz tu mayoría</Link></li>
              <li><Link href="/mocion-de-censura">Cómo funciona una moción de censura</Link></li>
              <li><Link href="/diccionario">Diccionario de política y tribunales</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      <Preguntas lista={FAQ} />
      <JsonLd datos={[
        migas([["Portada", "/"], ["Guías", "/guias"], ["Cómo se elige al presidente", "/como-se-elige-presidente"]]),
        { "@type": "Article", headline: TITULO, description: DESCRIPCION, inLanguage: "es-ES", datePublished: "2026-12-25", dateModified: "2026-12-25", author: EDITOR, publisher: EDITOR, mainEntityOfPage: `${SITE.url}/como-se-elige-presidente` },
        ...(video ? [{ "@type": "VideoObject", name: "Cómo se elige al presidente del Gobierno, en 3D", description: DESCRIPCION, thumbnailUrl: `${SITE.url}${video.poster}`, contentUrl: `${SITE.url}${video.mp4}`, uploadDate: "2026-12-25T20:00:00+01:00", duration: "PT1M11S" }] : []),
      ]} />
    </div>
  );
}
