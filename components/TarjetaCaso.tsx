import Link from "next/link";
import { Insignia } from "./Insignia";
import { Sello } from "./Sello";
import { PARTIDOS } from "@/lib/data/partidos";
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
        <span className="insignias">
          {caso.partidos.map((s) => (
            <Insignia key={s} clave={s} siglas={PARTIDOS.find((p) => p.slug === s)?.siglas ?? s} tam="mini" />
          ))}
        </span>
        <span>{caso.tribunal.split(" (")[0]}</span>
      </div>
    </li>
  );
}
