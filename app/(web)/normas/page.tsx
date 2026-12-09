import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Normas de los comentarios", description: "Qué se puede y qué no se puede publicar en los comentarios de Sin Bando." };

export default function Normas() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Normas de los comentarios</h1>
      <p>Los comentarios son para debatir. Se puede criticar con dureza a cualquier partido, político o idea.</p>
      <h2>Qué no se permite</h2>
      <ul>
        <li>Insultar o amenazar a otras personas, sean políticos o usuarios.</li>
        <li>Mensajes de odio por origen, religión, sexo, orientación sexual o discapacidad.</li>
        <li>Acusar a alguien con nombre de un delito como si fuera un hecho, si no hay una resolución judicial.</li>
        <li>Publicar datos personales: teléfonos, direcciones, DNI.</li>
        <li>Spam, publicidad y enlaces.</li>
      </ul>
      <h2>Cómo se moderan</h2>
      <p>
        Cada comentario pasa por un filtro automático, que incluye una revisión con inteligencia artificial. Si el filtro lo marca, queda
        retenido hasta que una persona lo revisa. Si tres usuarios denuncian un comentario, también se retiene. Quien incumple las normas
        varias veces pierde la posibilidad de comentar.
      </p>
      <p>
        Cada comentario es responsabilidad de quien lo escribe. Si crees que un comentario te afecta, escríbenos desde la página de{" "}
        <Link href="/rectificar">rectificaciones</Link> y lo revisaremos lo antes posible.
      </p>
    </div>
  );
}
