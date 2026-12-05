import type { Metadata } from "next";
import Link from "next/link";
import { todosLosCasos } from "@/lib/consultas";
import { PARTIDOS, PARTIDOS_PENDIENTES } from "@/lib/data/partidos";

export const metadata: Metadata = {
  title: "Partidos",
  description: "Casos documentados de cada partido, con su estado judicial.",
};

export default function Partidos() {
  return (
    <div className="contenedor">
      <h1>Partidos</h1>
      <p className="lectura">
        Un partido aparece aquí cuando tiene al menos un caso que cumple nuestro criterio de publicación. Que un partido
        tenga menos casos no significa que esté limpio: puede que todavía no lo hayamos documentado.
      </p>
      <ul className="partidos">
        {PARTIDOS.map((p) => {
          const total = todosLosCasos({ partido: p.slug }).length;
          return (
            <li key={p.slug}>
              <Link href={`/partidos/${p.slug}`}>{p.nombre}</Link>
              <span>
                {total} {total === 1 ? "caso" : "casos"}
              </span>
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
