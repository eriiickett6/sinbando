import type { Metadata } from "next";
import Link from "next/link";
import { Sello } from "@/components/Sello";
import { ESTADOS } from "@/lib/estado";
import type { Estado } from "@/lib/types";

export const metadata: Metadata = {
  title: "Cómo funciona la justicia",
  description: "Qué significa estar investigado, procesado o condenado, y qué hace cada tribunal.",
};

const PASOS: { estado: Estado; titulo: string; texto: string }[] = [
  { estado: "investigado", titulo: "Investigación", texto: "Un juez investiga si hay indicios de delito. Antes se decía imputado." },
  { estado: "pendiente_juicio", titulo: "Apertura de juicio", texto: "El juez ve indicios suficientes y envía el caso a juicio." },
  { estado: "pendiente_sentencia", titulo: "Juicio", texto: "Acusación y defensa presentan pruebas. Al acabar, queda visto para sentencia." },
  { estado: "condena_recurrible", titulo: "Sentencia", texto: "El tribunal condena o absuelve. Normalmente se puede recurrir." },
  { estado: "condena_firme", titulo: "Sentencia firme", texto: "Ya no cabe recurso ordinario. Solo queda el amparo ante el Constitucional." },
];

const TERMINOS = [
  ["Audiencia Nacional", "Tribunal con sede en Madrid que juzga los delitos más graves y los que afectan a varias comunidades, como las grandes tramas de corrupción."],
  ["Tribunal Supremo", "El tribunal más alto de la justicia ordinaria. Revisa sentencias y juzga directamente a diputados, senadores y miembros del Gobierno (aforados)."],
  ["Tribunal Constitucional", "No es un tribunal penal. Decide si se han vulnerado derechos fundamentales, por ejemplo en los recursos de amparo."],
  ["Tribunal de Cuentas", "Revisa las cuentas de los partidos y del sector público. Puede poner multas, pero no condenas penales."],
  ["Aforado", "Cargo público que solo puede ser juzgado por un tribunal superior, como el Supremo o el TSJ de su comunidad."],
  ["Partícipe a título lucrativo", "Quien se beneficia de un delito sin haberlo cometido. Tiene que devolver lo que recibió, pero no es condenado como autor."],
  ["Prevaricación", "Cuando una autoridad toma una decisión injusta sabiendo que lo es."],
  ["Cohecho", "Pagar o aceptar un soborno para que un cargo público haga algo, o deje de hacerlo."],
  ["Malversación", "Usar dinero público para fines distintos de los que le corresponden."],
  ["Tráfico de influencias", "Aprovechar una posición o una relación personal para conseguir una decisión favorable de un cargo público."],
  ["Indulto", "El Gobierno perdona total o parcialmente la pena de un condenado. El delito sigue constando."],
  ["Amnistía", "Una ley borra la responsabilidad penal de unos hechos concretos. Es distinta del indulto porque la aprueban las Cortes."],
];

export default function ComoFunciona() {
  const estados = (Object.keys(ESTADOS) as Estado[]).sort((a, b) => ESTADOS[a].orden - ESTADOS[b].orden);
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Cómo funciona la justicia</h1>
        <p>
          Para leer un caso hay que saber en qué punto está. No es lo mismo estar investigado que condenado, y una
          condena no es definitiva hasta que es firme.
        </p>
      </header>

      <section className="seccion" aria-labelledby="t-pasos">
        <h2 id="t-pasos">Las fases de un caso</h2>
        <ol className="pasos">
          {PASOS.map((p) => (
            <li key={p.titulo} data-estado={p.estado} className="revelar">
              <strong>{p.titulo}</strong>
              <span>{p.texto}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="seccion" aria-labelledby="t-sellos">
        <h2 id="t-sellos">Qué significa cada sello</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Sello</th>
                <th scope="col">Qué significa</th>
              </tr>
            </thead>
            <tbody>
              {estados.map((e) => (
                <tr key={e}>
                  <td><Sello estado={e} /></td>
                  <td>{ESTADOS[e].explicacion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="seccion" aria-labelledby="t-glosario">
        <h2 id="t-glosario">Glosario</h2>
        <dl className="glosario">
          {TERMINOS.map(([t, d]) => (
            <div key={t} className="revelar">
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        <p className="aviso">
          ¿Echas en falta algún término? <Link href="/rectificar">Escríbenos</Link>.
        </p>
      </section>
    </div>
  );
}
