import Link from "next/link";
import { Sello } from "./Sello";
import { nombresPartidos } from "@/lib/consultas";
import type { Caso } from "@/lib/types";

export function TarjetaCaso({ caso }: { caso: Caso }) {
  return (
    <li className="caso-tarjeta" data-estado={caso.estado}>
      <Sello estado={caso.estado} />
      <h3>
        <Link href={`/casos/${caso.slug}`}>{caso.titulo}</Link>
      </h3>
      <p>{caso.entradilla}</p>
      <div className="caso-pie">
        <strong>{nombresPartidos(caso.partidos)}</strong>
        <span>{caso.tribunal.split(" (")[0]}</span>
      </div>
    </li>
  );
}
