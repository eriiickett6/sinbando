import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TITULAR, PLANES } from "@/lib/monetizacion";

export const metadata: Metadata = {
  title: "Hazte miembro",
  description: "Sin Bando no cobra a partidos ni a gobiernos. Lo sostienen sus lectores. Hazte miembro desde 3 € al mes.",
};

const VENTAJAS = [
  { titulo: "Sin anuncios", texto: "Navega por toda la web y ve los vídeos sin publicidad." },
  { titulo: "Alertas a medida", texto: "Te avisamos cuando se mueve un caso, vota tu diputado o licita tu ayuntamiento." },
  { titulo: "Informes en PDF", texto: "Descarga las fichas, el comparador de programas y los datos de tu municipio para imprimir o compartir." },
  { titulo: "Insignia en el foro", texto: "Tu nombre aparece con la marca de miembro en comentarios y temas." },
];

const PREGUNTAS = [
  { p: "¿Lo que hay ahora en la web pasará a ser de pago?", r: "No. Las fichas, los datos y los documentos son gratis para siempre. La membresía paga comodidades, no información." },
  { p: "¿Puedo darme de baja?", r: "Cuando quieras, desde el enlace del recibo. No hay permanencia." },
  { p: "¿A dónde va el dinero?", r: "Al servidor, a la inteligencia artificial que resume las fuentes oficiales y a las horas de revisar sentencias. Cada año publicamos las cuentas en Quién nos paga." },
  { p: "¿Puede un partido hacerse mecenas?", r: "No. No aceptamos dinero de partidos, de sus fundaciones ni de sus cargos." },
];

export default function Miembros() {
  if (!TITULAR) notFound();
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Hazte miembro</h1>
        <p>
          Sin Bando no acepta dinero de partidos ni publicidad de gobiernos. Lo que lo mantiene independiente son sus lectores. Con lo que
          cuesta un café al mes, haces que siga existiendo.
        </p>
      </header>

      <ul className="planes">
        <li className="plan">
          <h2>Lector</h2>
          <p className="plan-precio">Gratis</p>
          <ul>
            <li>Todas las fichas, datos y documentos</li>
            <li>Opinar, comentar y escribir en el foro</li>
            <li>Boletín semanal</li>
          </ul>
          <Link className="boton boton-fantasma" href="/cuenta">Crear cuenta</Link>
        </li>
        {PLANES.map((p) => (
          <li key={p.id} className="plan" data-destacado={p.destacado || undefined}>
            {p.destacado && <span className="plan-sello">El más elegido</span>}
            <h2>{p.nombre}</h2>
            <p className="plan-precio">{p.precio}</p>
            <ul>
              <li>Todo lo gratis</li>
              <li>Sin anuncios</li>
              <li>Alertas e informes en PDF</li>
              {p.id === "mecenas" && <li>Tu nombre en la página de mecenas, si quieres</li>}
            </ul>
            {p.url ? (
              <a className="boton" href={p.url} rel="noopener">Hazte {p.nombre.toLowerCase()}</a>
            ) : (
              <span className="plan-pronto">Muy pronto</span>
            )}
          </li>
        ))}
      </ul>

      <section className="bloque" aria-labelledby="t-ventajas">
        <h2 id="t-ventajas">Qué tienen los miembros</h2>
        <ul className="tarjetas-info">
          {VENTAJAS.map((v) => (
            <li key={v.titulo}>
              <h3>{v.titulo}</h3>
              <p>{v.texto}</p>
            </li>
          ))}
        </ul>
        <p className="nota">Las alertas, los informes en PDF y la insignia se están preparando: la membresía se abrirá cuando estén listos.</p>
      </section>

      <section className="bloque" aria-labelledby="t-preguntas">
        <h2 id="t-preguntas">Preguntas</h2>
        {PREGUNTAS.map((q) => (
          <details key={q.p} className="pregunta">
            <summary>{q.p}</summary>
            <p>{q.r}</p>
          </details>
        ))}
        <p className="nota">
          Las reglas sobre el dinero están en <Link href="/financiacion">Quién nos paga</Link>.
        </p>
      </section>
    </div>
  );
}
