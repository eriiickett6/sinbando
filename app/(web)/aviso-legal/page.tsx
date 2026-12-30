import type { Metadata } from "next";
import Link from "next/link";
import { TITULAR } from "@/lib/monetizacion";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso legal", robots: { index: false } };

export default function AvisoLegal() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Aviso legal</h1>
      <h2>Quién hace esta web</h2>
      {TITULAR ? (
        <p>
          El titular de {SITE.nombre} es {TITULAR.nombre}, con NIF {TITULAR.nif} y domicilio en {TITULAR.domicilio}. Correo:{" "}
          <a href={`mailto:${SITE.correo}`}>{SITE.correo}</a>.
        </p>
      ) : (
        <p>
          {SITE.nombre} es un proyecto personal. Hoy no tiene publicidad, no cobra cuotas y no vende nada. No depende de ningún partido.
          Puedes escribir a <a href={`mailto:${SITE.correo}`}>{SITE.correo}</a>.
        </p>
      )}
      <h2>Qué vas a encontrar</h2>
      <p>
        Información sobre política e instituciones, sacada de documentos oficiales y de prensa enlazada. No es asesoramiento legal. Parte
        de los textos se prepara con ayuda de inteligencia artificial y puede tener errores: manda siempre la fuente original.
      </p>
      <h2>Personas que aparecen en los casos</h2>
      <p>
        Toda persona investigada o acusada es inocente mientras no haya una condena firme. Cada ficha dice en qué punto está el caso, qué
        se ha probado, qué falta y qué dice la defensa.
      </p>
      <h2>Pedir una corrección</h2>
      <p>
        Si un dato sobre ti es incorrecto, puedes pedir que lo cambiemos en la página de <Link href="/rectificar">rectificaciones</Link>.
        También puedes ejercer el derecho de rectificación de la Ley Orgánica 2/1984.
      </p>
      <h2>Uso de los contenidos</h2>
      <p>
        Puedes citar y enlazar nuestros textos si dices de dónde salen. Los documentos oficiales, las fotos, los logos y las marcas son de
        sus dueños. Los autores de las fotos están en <Link href="/creditos-fotos">su página</Link>.
      </p>
      <h2>Enlaces y comentarios</h2>
      <p>
        No controlamos las webs que enlazamos. Los comentarios son de quien los escribe y tienen que cumplir las{" "}
        <Link href="/normas">normas</Link>. Si ves uno ilegal, avísanos y lo revisaremos.
      </p>
    </div>
  );
}
