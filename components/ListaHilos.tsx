import Link from "next/link";
import { categoriaForo } from "@/lib/foro";
import type { HiloForo } from "@/lib/foro-datos";
import { fechaLarga } from "@/lib/formato";

export function ListaHilos({ hilos, conCategoria = true }: { hilos: HiloForo[]; conCategoria?: boolean }) {
  return (
    <ul className="lista-hilos">
      {hilos.map((h) => (
        <li key={h.id} data-fijado={h.fijado || undefined}>
          <div>
            <Link href={`/foro/hilo/${h.id}`} className="hilo-titulo">{h.titulo}</Link>
            <p className="hilo-meta">
              {h.fijado && <span className="hilo-fijado">Fijado</span>}
              {conCategoria && <Link href={`/foro/${h.categoria}`}>{categoriaForo(h.categoria)?.nombre ?? h.categoria}</Link>}
              <span>por {h.alias}</span>
              <span>{fechaLarga(h.creado.slice(0, 10))}</span>
            </p>
          </div>
          <span className="hilo-respuestas">
            <strong>{h.respuestas}</strong> {h.respuestas === 1 ? "respuesta" : "respuestas"}
          </span>
        </li>
      ))}
    </ul>
  );
}
