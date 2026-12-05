import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quién nos paga",
  description: "De dónde sale el dinero de Sin Bando.",
};

export default function Financiacion() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Quién nos paga</h1>
      <p>Sin Bando se financia con publicidad, con la cuota de sus miembros y con patrocinios de la newsletter.</p>
      <h2>Lo que no aceptamos</h2>
      <ul>
        <li>Dinero de partidos políticos, de sus fundaciones o de sus cargos.</li>
        <li>Publicidad institucional de gobiernos, comunidades o ayuntamientos.</li>
        <li>Patrocinios de empresas que aparezcan en un caso abierto de la web.</li>
      </ul>
      <h2>Lo que es gratis para siempre</h2>
      <p>
        Las fichas, los datos y los documentos. La membresía paga extras, como ver los vídeos sin anuncios, pero nunca
        información.
      </p>
      <p>Publicaremos aquí un resumen de ingresos cada año.</p>
    </div>
  );
}
