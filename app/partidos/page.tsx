import type { Metadata } from "next";
import Link from "next/link";
import { TiraEstados } from "@/components/BarraEstados";
import { estadosPorPartido } from "@/lib/consultas";
import { PARTIDOS, PARTIDOS_PENDIENTES } from "@/lib/data/partidos";

export const metadata: Metadata = {
  title: "Partidos",
  description: "Casos documentados de cada partido, con su estado judicial.",
};

export default function Partidos() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Partidos</h1>
        <p>
          Un partido aparece aquí cuando tiene al menos un caso que cumple nuestro criterio. Que tenga menos fichas no
          significa que esté limpio: puede que aún no lo hayamos documentado.
        </p>
      </header>
      <ul className="partidos">
        {PARTIDOS.map((p) => {
          const datos = estadosPorPartido(p.slug);
          const total = datos.reduce((s, d) => s + d.total, 0);
          return (
            <li key={p.slug} className="partido">
              <Link href={`/partidos/${p.slug}`}>{p.nombre}</Link>
              <p>{total === 1 ? "1 caso" : `${total} casos`}</p>
              <TiraEstados datos={datos} alto={8} />
            </li>
          );
        })}
      </ul>
      <p className="aviso">
        En revisión, todavía sin fichas: {PARTIDOS_PENDIENTES.join(", ")}.{" "}
        <Link href="/metodologia">Cómo elegimos los casos</Link>.
      </p>
    </div>
  );
}
