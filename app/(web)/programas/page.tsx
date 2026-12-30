import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { ETIQUETAS_UE, FUENTES, MEDIDAS, OBLIGACIONES_UE, PARTIDOS_PROGRAMA, PERFILES } from "@/lib/data/programas";
import { Comparador } from "./Comparador";

export const metadata: Metadata = {
  title: "Programas electorales comparados: qué te da cada partido",
  description: "Compara los programas de las elecciones de 2026 según tu situación: alquiler, hijos, autónomo, pensionista o joven. Qué promete cada partido y qué quitaría.",
};

export default function Programas() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>¿Qué te da y qué te quita cada partido?</h1>
        <p>
          Las medidas de los programas de las elecciones del 29 de noviembre de 2026 que te afectan directamente. Marca tu situación y
          verás, partido a partido, qué te daría y qué te quitaría.
        </p>
      </header>

      <aside className="aviso-ia" aria-label="Cómo leer esta página">
        <p>
          <strong>Cómo leerlo.</strong> «Te da» significa que la medida te da dinero, una ayuda, una rebaja de impuestos o un derecho nuevo.
          «Te quita» significa que elimina o recorta algo que tienes hoy, o te pone un impuesto o un límite nuevo. No dice si al final te
          conviene: muchas medidas tienen efectos indirectos que los expertos discuten (por ejemplo, si topar el alquiler hace que haya más o
          menos pisos). Son promesas de campaña, no leyes, y cada una enlaza a su fuente: el programa completo, con la página, en PP, PSOE, Vox y
          Frente Amplio, y resúmenes publicados por medios en los demás partidos.
        </p>
      </aside>

      <section className="bloque obligaciones-ue" aria-labelledby="t-ue">
        <h2 id="t-ue">
          <span className="sello-ue">UE</span> Lo que no depende de quién gobierne
        </h2>
        <p>
          Algunas cosas que aparecen en los programas, o que ninguno menciona, son en realidad obligaciones de la Unión Europea: España
          tiene que cumplirlas gane quien gane. En las medidas verás estas etiquetas:{" "}
          {Object.values(ETIQUETAS_UE).map((e, i) => (
            <span key={e}>
              {i > 0 && ", "}«{e}»
            </span>
          ))}
          .
        </p>
        <ul className="lista-obligaciones">
          {OBLIGACIONES_UE.map((o) => (
            <li key={o.titulo}>
              <h3>{o.titulo}</h3>
              <p>{o.texto}</p>
              <a href={o.fuente.url} target="_blank" rel="noopener nofollow" className="fuente-mini">
                {o.fuente.titulo}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Anuncio hueco="horizontal" />

      <Comparador perfiles={PERFILES} partidos={PARTIDOS_PROGRAMA} medidas={MEDIDAS} fuentes={FUENTES} />

      <p className="nota">
        ¿Qué se está pactando de verdad? Mira <Link href="/negociacion">lo que se sabe de la negociación entre PP y Vox</Link>. Si ves una
        medida mal resumida, <Link href="/rectificar">avísanos</Link>.
      </p>
    </div>
  );
}
