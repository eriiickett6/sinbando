import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { EDITOR, JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { NEGOCIACION as N } from "@/lib/data/negociacion";
import { fechaLarga } from "@/lib/formato";
import { SITE } from "@/lib/site";

// Cuando se vote (13 de enero de 2027), cambiar título, tabla y preguntas por el resultado.
const TITULO = "Investidura de Feijóo: fecha, hora y quién vota a favor";
const DESCRIPCION = "El debate es el 12 y 13 de enero de 2027 en el Congreso. A qué hora empieza, cuántos votos necesita Feijóo y qué ha dicho que votará cada partido.";
export const metadata: Metadata = { title: TITULO, description: DESCRIPCION, openGraph: { title: TITULO, description: DESCRIPCION, type: "article" } };

const VOTOS: { quien: string; escanos: number; voto: "Sí" | "No" | "Sin confirmar" }[] = [
  { quien: "PP", escanos: 132, voto: "Sí" },
  { quien: "Vox", escanos: 52, voto: "Sí" },
  { quien: "UPN", escanos: 2, voto: "Sí" },
  { quien: "PSOE", escanos: 117, voto: "No" },
  { quien: "Frente Amplio", escanos: 10, voto: "No" },
  { quien: "PNV", escanos: 3, voto: "No" },
  { quien: "Compromís", escanos: 3, voto: "No" },
  { quien: "ERC", escanos: 11, voto: "Sin confirmar" },
  { quien: "EH Bildu", escanos: 7, voto: "Sin confirmar" },
  { quien: "Junts", escanos: 5, voto: "Sin confirmar" },
  { quien: "Adelante Andalucía", escanos: 4, voto: "Sin confirmar" },
  { quien: "BNG", escanos: 2, voto: "Sin confirmar" },
  { quien: "Coalición Canaria y Primero Canarias", escanos: 2, voto: "Sin confirmar" },
];
const suma = (v: string) => VOTOS.filter((x) => x.voto === v).reduce((s, x) => s + x.escanos, 0);

const FAQ = [
  { p: "¿Cuándo es la investidura de Feijóo?", r: "El debate es el martes 12 y el miércoles 13 de enero de 2027. La votación se espera el miércoles 13." },
  { p: "¿A qué hora empieza y a qué hora se vota?", r: "Empieza el martes 12 a las 12:00. La votación se calcula para el mediodía del miércoles 13, aunque la hora exacta depende de lo que dure el debate." },
  { p: "¿Cuántos votos necesita Feijóo?", r: `En la primera votación, 176 de 350. PP, Vox y UPN han dicho que votarán a favor y suman ${suma("Sí")}.` },
  { p: "¿Qué pasa si no llega a 176?", r: "Se vota otra vez 48 horas después. En esa segunda votación basta con más síes que noes." },
  { p: "¿Cuándo sería presidente?", r: "Si gana la votación, el rey le nombra y promete o jura el cargo. La prensa lo sitúa en el jueves 14 de enero." },
  { p: "¿Entrará Vox en el Gobierno?", r: "No se sabe todavía. Vox ha confirmado sus votos, pero no ha dicho si tendrá ministros." },
];

export default function Investidura() {
  return (
    <div className="contenedor pagina estrecha">
      <JsonLd datos={[
        migas([["Portada", "/"], ["Investidura de Feijóo", "/investidura-feijoo"]]),
        { "@type": "Article", headline: TITULO, description: DESCRIPCION, inLanguage: "es-ES", datePublished: "2026-12-30", dateModified: N.revisado > "2026-12-30" ? N.revisado : "2026-12-30", author: EDITOR, publisher: EDITOR, image: `${SITE.url}/investidura-feijoo/opengraph-image`, mainEntityOfPage: `${SITE.url}/investidura-feijoo` },
      ]} />
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/">Portada</Link></li><li><Link href="/negociacion">Pacto PP y Vox</Link></li></ol></nav>
      <header className="pagina-cabeza">
        <h1>Investidura de Feijóo: fecha, hora y votos</h1>
        <p>
          El debate de investidura de Alberto Núñez Feijóo es el <b>12 y el 13 de enero de 2027</b>. Necesita 176 votos y los partidos que
          han dicho que sí suman <b>{suma("Sí")}</b>.
        </p>
      </header>

      <section className="bloque" aria-labelledby="t-horario">
        <h2 id="t-horario">Fechas y horarios</h2>
        <ul className="lista-simple">
          {N.calendario.map((c) => (
            <li key={c.fecha}><b>{fechaLarga(c.fecha)}</b>: {c.texto}</li>
          ))}
        </ul>
        <p>Se puede seguir en directo en la web del Congreso, que emite los plenos.</p>
      </section>

      <section className="bloque" aria-labelledby="t-votos">
        <h2 id="t-votos">Qué votará cada partido</h2>
        <p>{suma("Sí")} diputados a favor, {suma("No")} en contra y {suma("Sin confirmar")} de partidos que no hemos podido confirmar.</p>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table className="tabla">
            <thead><tr><th scope="col">Partido</th><th scope="col">Diputados</th><th scope="col">Voto anunciado</th></tr></thead>
            <tbody>
              {VOTOS.map((v) => (
                <tr key={v.quien}><th scope="row">{v.quien}</th><td>{v.escanos}</td><td>{v.voto}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="nota">Es lo que ha anunciado cada uno, no el resultado. ¿Quieres probar otras sumas? Usa el <Link href="/pactometro">pactómetro</Link>.</p>
      </section>
      <Anuncio hueco="articulo" />

      <section className="bloque" aria-labelledby="t-dicen">
        <h2 id="t-dicen">Qué dice cada partido</h2>
        <div className="posiciones">
          {N.posiciones.map((p) => (
            <article key={p.partido}>
              <h3>{p.partido}</h3>
              <p>{p.texto}</p>
              <a className="fuente-mini" href={p.fuente.url} rel="noopener nofollow" target="_blank">{p.fuente.titulo}</a>
            </article>
          ))}
        </div>
      </section>

      <Preguntas lista={FAQ} titulo="Preguntas sobre la investidura" />
      <p className="nota">
        Más: <Link href="/negociacion">qué se sabe del pacto entre PP y Vox</Link>, <Link href="/como-se-elige-presidente">cómo se elige al presidente, paso a paso</Link> y{" "}
        <Link href="/congreso">quiénes son los 350 diputados</Link>. Fuentes: <a href="https://www.democrata.es/politica/ampliacion-alvarez-de-toledo-fija-para-el-12-y-13-de-enero-la-investidura-de-feijoo-en-el-congreso/" rel="noopener nofollow" target="_blank">Demócrata</a> y{" "}
        <a href="https://www.elespanol.com/espana/politica/20261229/debate-investidura-feijoo-celebrara-enero-lider-pp-buscara-formar-coalicion-vox/1003744510554_0.html" rel="noopener nofollow" target="_blank">El Español</a>.
      </p>
    </div>
  );
}
