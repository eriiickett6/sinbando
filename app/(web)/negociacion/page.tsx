import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { NEGOCIACION as N } from "@/lib/data/negociacion";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Pacto PP y Vox: qué se sabe de la negociación",
  description: "Qué han acordado Feijóo y Abascal y qué falta: lo que confirman los partidos, lo que cuenta la prensa, lo que pide cada uno y las fechas.",
};

function Fuente({ f }: { f: { titulo: string; url: string } }) {
  return (
    <a className="fuente-mini" href={f.url} rel="noopener nofollow" target="_blank">
      {f.titulo}
    </a>
  );
}

export default function Negociacion() {
  const total = N.escanos.pp + N.escanos.upn + N.escanos.vox;
  return (
    <div className="contenedor pagina estrecha negociacion">
      <header className="pagina-cabeza">
        <h1>Pacto PP y Vox: qué se sabe de la negociación</h1>
        <p>{N.resumen}</p>
        <p className="nota">
          Los dos partidos han pactado negociar con discreción, así que aquí solo hay lo que se ha publicado: separamos lo que confirman
          ellos de lo que cuenta la prensa. Revisado el {fechaLarga(N.revisado)}.
        </p>
      </header>

      <section className="bloque" aria-labelledby="t-suma">
        <h2 id="t-suma">La suma</h2>
        <svg className="barra-suma" viewBox="0 0 350 24" role="img" aria-labelledby="t-suma-desc">
          <title id="t-suma-desc">{`PP ${N.escanos.pp}, UPN ${N.escanos.upn} y Vox ${N.escanos.vox}: ${total} de 350. Mayoría absoluta: ${N.escanos.mayoria}.`}</title>
          <rect x="0" y="4" width="350" height="16" fill="#e3e7ec" />
          <rect x="0" y="4" width={N.escanos.pp} height="16" fill="#1f5fbf" />
          <rect x={N.escanos.pp} y="4" width={N.escanos.upn} height="16" fill="#5b8fd9" />
          <rect x={N.escanos.pp + N.escanos.upn} y="4" width={N.escanos.vox} height="16" fill="#4c9a2a" />
          <line x1={N.escanos.mayoria} x2={N.escanos.mayoria} y1="0" y2="24" stroke="#142033" strokeWidth="1.5" />
        </svg>
        <p>
          PP <b>{N.escanos.pp}</b> + UPN <b>{N.escanos.upn}</b> + Vox <b>{N.escanos.vox}</b> = <b>{total}</b> diputados. La raya marca la
          mayoría absoluta, {N.escanos.mayoria}. En la primera votación de investidura hace falta esa mayoría; en la segunda, 48 horas
          después, basta con más síes que noes.
        </p>
      </section>
      <Anuncio hueco="horizontal" />

      <section className="bloque" aria-labelledby="t-conf">
        <h2 id="t-conf">Lo confirmado</h2>
        <ol className="linea">
          {N.confirmado.map((h, i) => (
            <li key={i}>
              <time dateTime={h.fecha}>{fechaLarga(h.fecha)}</time>
              <p>{h.texto}</p>
              <p className="aviso">
                <Fuente f={h.fuente} />
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bloque" aria-labelledby="t-prensa">
        <h2 id="t-prensa">Lo que cuenta la prensa</h2>
        <p className="nota">Informaciones publicadas por medios que ningún partido ha confirmado oficialmente.</p>
        <ul className="lista-prensa">
          {N.segunPrensa.map((p, i) => (
            <li key={i}>
              <p>{p.texto}</p>
              <Fuente f={p.fuente} />
            </li>
          ))}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="t-pos">
        <h2 id="t-pos">Qué dice cada partido</h2>
        <div className="posiciones">
          {N.posiciones.map((p) => (
            <article key={p.partido}>
              <h3>{p.partido}</h3>
              <p>{p.texto}</p>
              <Fuente f={p.fuente} />
            </article>
          ))}
        </div>
      </section>

      <section className="bloque" aria-labelledby="t-pend">
        <h2 id="t-pend">Lo que todavía no se sabe</h2>
        <ul>
          {N.pendiente.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="t-cal">
        <h2 id="t-cal">Próximas fechas</h2>
        <ul className="lista-simple">
          {N.calendario.map((c) => (
            <li key={c.fecha}>
              <b>{fechaLarga(c.fecha)}</b>: {c.texto}
            </li>
          ))}
        </ul>
      </section>

      <p className="nota">
        Más contexto: <Link href="/investidura-feijoo">fecha, hora y votos de la investidura</Link>, <Link href="/pactos">todos los pactos desde 2023</Link>, <Link href="/gobiernos">quién gobierna en cada comunidad</Link>{" "}
        (PP y Vox ya gobiernan juntos en Andalucía, Aragón, Castilla y León y Extremadura) y las <Link href="/noticias">últimas noticias</Link>.
      </p>
    </div>
  );
}
