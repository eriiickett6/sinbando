import type { Metadata } from "next";
import Link from "next/link";
import { Sello } from "@/components/Sello";
import { ESTADOS } from "@/lib/estado";
import type { Estado } from "@/lib/types";

export const metadata: Metadata = {
  title: "Cómo trabajamos",
  description: "Criterios para publicar un caso, cómo etiquetamos el estado judicial y cómo corregimos errores.",
};

export default function Metodologia() {
  const estados = (Object.keys(ESTADOS) as Estado[]).sort((a, b) => ESTADOS[a].orden - ESTADOS[b].orden);
  return (
    <div className="contenedor pagina prosa">
      <h1>Cómo trabajamos</h1>
      <p>
        Contamos lo que dicen los documentos: sentencias, autos, el BOE, el Tribunal de Cuentas y el Banco de España.
        Usamos la prensa para el contexto, y para lo que los tribunales no publican. Si una condena
        solo la hemos podido enlazar en prensa, lo verás en las fuentes de su ficha.
      </p>

      <h2>Qué casos publicamos</h2>
      <p>
        Publicamos un caso cuando afecta a un cargo público o a un partido y hay un tribunal o el Tribunal de Cuentas de por
        medio: una condena, un juicio, una investigación abierta o un archivo. El criterio es el mismo para todos los
        partidos.
      </p>

      <h2>Qué significa cada sello</h2>
      <p>
        Hay una explicación más completa en <Link href="/como-funciona">Cómo funciona la justicia</Link>.
      </p>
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

      <h2>La presunción de inocencia</h2>
      <p>
        Mientras no haya una sentencia, nadie es culpable. En esos casos escribimos lo que dice la acusación como
        acusación y damos siempre la versión de la defensa. Cuando un caso se archiva o alguien es absuelto, lo
        publicamos igual de visible.
      </p>

      <h2>Errores y rectificaciones</h2>
      <p>
        Cualquiera puede pedir una corrección desde el <Link href="/rectificar">formulario de rectificación</Link>.
        Respondemos en los plazos que marca la Ley Orgánica 2/1984 y dejamos constancia del cambio en la ficha.
      </p>

      <h2>Vídeos y voces</h2>
      <p>
        Nuestros vídeos usan un narrador propio. Nunca imitamos ni clonamos la voz o la cara de una persona real. Los documentos que
        aparecen en los vídeos son recreaciones y citan el original.
      </p>

      <h2>De dónde salen los datos de instituciones</h2>
      <ul>
        <li>Votaciones, diputados, iniciativas y leyes: datos abiertos del Congreso de los Diputados, descargados cada noche.</li>
        <li>Senadores y votaciones del Senado: datos abiertos del Senado.</li>
        <li>Alcaldes y concejales: Ministerio de Política Territorial, consulta de cargos electos locales.</li>
        <li>Diputados autonómicos: Wikidata, filtrando los mandatos de la legislatura actual. Es la única fuente común; puede faltar alguien.</li>
        <li>Gobiernos y escaños autonómicos: revisados a mano, con la fuente y la fecha en cada página.</li>
      </ul>
      <p>
        Las votaciones de los parlamentos autonómicos y de los plenos municipales no tienen datos abiertos comunes, así que enlazamos a la
        web oficial de cada institución.
      </p>
    </div>
  );
}
