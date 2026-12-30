import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { EDITOR, JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { SITE } from "@/lib/site";

const TITULO = "Cómo funciona una moción de censura en España";
const DESCRIPCION = "Quién la puede presentar, cuántos votos necesita, qué plazos tiene y las seis que se han votado en el Congreso desde 1980.";
export const metadata: Metadata = { title: TITULO, description: DESCRIPCION, openGraph: { title: TITULO, description: DESCRIPCION, type: "article" } };

const PASOS = [
  { t: "La firman al menos 35 diputados", d: "Es la décima parte del Congreso. El escrito tiene que incluir un candidato a presidente." },
  { t: "Se espera cinco días", d: "No se puede votar antes. En los dos primeros se pueden presentar mociones alternativas." },
  { t: "Debate en el Pleno", d: "Alguien defiende la moción y el candidato presenta su programa." },
  { t: "Votación pública", d: "Cada diputado dice su voto en voz alta. Hacen falta 176 síes." },
  { t: "Cambio de presidente", d: "Si sale, el presidente dimite y el candidato ocupa su lugar sin que haya elecciones. Si no sale, los firmantes no pueden presentar otra en el mismo periodo de sesiones." },
];
const HISTORIA = [
  ["1980", "Felipe González (PSOE)", "Adolfo Suárez", "152", "166", "Rechazada"],
  ["1987", "Antonio Hernández Mancha (AP)", "Felipe González", "67", "195", "Rechazada"],
  ["2017", "Pablo Iglesias (Unidas Podemos)", "Mariano Rajoy", "82", "170", "Rechazada"],
  ["2018", "Pedro Sánchez (PSOE)", "Mariano Rajoy", "180", "169", "Aprobada"],
  ["2020", "Santiago Abascal (Vox)", "Pedro Sánchez", "52", "298", "Rechazada"],
  ["2023", "Ramón Tamames (por Vox)", "Pedro Sánchez", "53", "201", "Rechazada"],
];
const FAQ = [
  { p: "¿Cuántas mociones de censura han salido adelante en España?", r: "En el Congreso, una: la de Pedro Sánchez contra Mariano Rajoy, el 1 de junio de 2018, con 180 votos a favor." },
  { p: "¿Después de una moción de censura hay elecciones?", r: "No hace falta. El candidato pasa a ser presidente. Puede convocarlas después si quiere." },
  { p: "¿Puede el presidente convocar elecciones para evitarla?", r: "No. Mientras una moción de censura está en trámite, no se pueden disolver las Cortes." },
  { p: "¿Y en los ayuntamientos?", r: "También existe. La tiene que firmar la mayoría absoluta de los concejales y proponer a otro alcalde." },
];

export default function Mocion() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Cómo funciona una moción de censura</h1>
        <p>Es la forma de cambiar de presidente del Gobierno sin pasar por las urnas. Solo sirve si hay un candidato alternativo y 176 diputados detrás.</p>
      </header>
      <div className="dos-columnas">
        <div>
          <ol className="pasos-lista">{PASOS.map((p) => <li key={p.t}><h2>{p.t}</h2><p>{p.d}</p></li>)}</ol>
          <p className="nota">Fuente: <a href="https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a113" rel="noopener" target="_blank">artículos 113 a 115 de la Constitución (BOE)</a>.</p>
        </div>
        <aside>
          <div className="panel">
            <h2>Prueba los números</h2>
            <p>En el pactómetro puedes ver qué partidos sumarían 176.</p>
            <p><Link href="/pactometro">Abrir el pactómetro</Link></p>
          </div>
          <Anuncio hueco="lateral" />
        </aside>
      </div>
      <section className="bloque" aria-labelledby="t-historia">
        <h2 id="t-historia">Las seis que se han votado en el Congreso</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table className="tabla">
            <thead><tr><th scope="col">Año</th><th scope="col">Candidato</th><th scope="col">Contra</th><th scope="col">Sí</th><th scope="col">No</th><th scope="col">Resultado</th></tr></thead>
            <tbody>{HISTORIA.map((f) => <tr key={f[0]}><th scope="row">{f[0]}</th>{f.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="nota">Fuente: <a href="https://www.congreso.es/es/cem/mociones-de-censura" rel="noopener" target="_blank">Congreso de los Diputados</a>.</p>
      </section>
      <Preguntas lista={FAQ} />
      <JsonLd datos={[
        migas([["Portada", "/"], ["Guías", "/guias"], ["Moción de censura", "/mocion-de-censura"]]),
        { "@type": "Article", headline: TITULO, description: DESCRIPCION, inLanguage: "es-ES", datePublished: "2026-12-25", author: EDITOR, publisher: EDITOR, mainEntityOfPage: `${SITE.url}/mocion-de-censura` },
      ]} />
    </div>
  );
}
