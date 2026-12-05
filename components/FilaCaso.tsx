import Link from "next/link";
import { Sello } from "./Sello";
import { nombresPartidos } from "@/lib/consultas";
import type { Caso } from "@/lib/types";

export function FilaCaso({ caso }: { caso: Caso }) {
  return (
    <li className="caso-fila">
      <div>
        <Sello estado={caso.estado} />
      </div>
      <article>
        <h3>
          <Link href={`/casos/${caso.slug}`}>{caso.titulo}</Link>
        </h3>
        <p>{caso.entradilla}</p>
      </article>
      <p className="caso-meta">
        <strong>{nombresPartidos(caso.partidos)}</strong>
        {caso.periodo}
      </p>
    </li>
  );
}
