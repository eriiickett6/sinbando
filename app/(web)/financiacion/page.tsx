import type { Metadata } from "next";
import Link from "next/link";
import { Tarjetas } from "@/components/Contexto";
import { TITULAR } from "@/lib/monetizacion";

export const metadata: Metadata = {
  title: "Quién nos paga",
  description: "De dónde sale el dinero de Sin Bando, qué no aceptamos y qué será gratis siempre.",
};

const INGRESOS = [
  { titulo: "Publicidad", texto: "Anuncios en las páginas y en los vídeos. Nunca dentro de una ficha de caso ni junto a la foto de un acusado." },
  { titulo: "Membresía", texto: "Una cuota para quien quiera apoyar la web. Da extras, como ver los vídeos sin anuncios, pero nunca más información." },
  { titulo: "Newsletter", texto: "Patrocinios en el boletín, marcados siempre como patrocinio y separados del contenido." },
];

const NO_ACEPTAMOS = [
  { titulo: "Partidos", texto: "Dinero de partidos políticos, de sus fundaciones o de sus cargos públicos." },
  { titulo: "Administraciones", texto: "Publicidad institucional de gobiernos, comunidades o ayuntamientos, que podría condicionar lo que contamos de ellos." },
  { titulo: "Empresas en un caso", texto: "Patrocinios de empresas que aparezcan en un caso abierto de la web, mientras siga abierto." },
];

const GRATIS = [
  "Todas las fichas de casos, con sus sentencias y documentos.",
  "Los datos de votaciones, diputados, deuda y gobiernos.",
  "El comparador de programas y el test de votaciones.",
  "Las noticias y los comentarios.",
];

export default function Financiacion() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Quién nos paga</h1>
        <p>
          Una web que cuenta lo que hacen todos los partidos no puede depender del dinero de ninguno.{" "}
          {TITULAR
            ? "Por eso se financia con tres fuentes y rechaza otras tres."
            : "Hoy no tiene ningún ingreso: ni anuncios, ni cuotas, ni patrocinios. Los gastos los paga su autor. Si algún día eso cambia, estas serán las reglas."}
        </p>
      </header>
      <Tarjetas titulo={TITULAR ? "De dónde sale el dinero" : "De dónde podría salir el dinero"} items={INGRESOS} />
      <Tarjetas titulo="Lo que no aceptamos" items={NO_ACEPTAMOS} />
      <div className="dos-columnas bloque">
        <section aria-labelledby="t-gratis">
          <h2 id="t-gratis">Lo que es gratis para siempre</h2>
          <ul>
            {GRATIS.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          <p>La membresía paga comodidades, nunca acceso a la información.</p>
        </section>
        <aside>
          <div className="panel">
            <h2>Cuentas claras</h2>
            <p>Publicaremos aquí cada año un resumen de ingresos por fuente y de gastos (servidor, inteligencia artificial y dominio).</p>
            <p>
              Si ves algo que choque con estas reglas, <Link href="/rectificar">escríbenos</Link>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
