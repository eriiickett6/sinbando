import type { Metadata } from "next";
import Link from "next/link";
import { FilaCaso } from "@/components/FilaCaso";
import { todosLosCasos, partidoPorSlug } from "@/lib/consultas";
import { ESTADOS, esEstado } from "@/lib/estado";
import { PARTIDOS } from "@/lib/data/partidos";
import type { Estado } from "@/lib/types";

export const metadata: Metadata = {
  title: "Casos",
  description: "Todos los casos de corrupción documentados, con su estado judicial y sus fuentes oficiales.",
};

type Params = Promise<{ estado?: string | string[]; partido?: string | string[] }>;

function unico(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function Casos({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  // Solo se aceptan valores de la lista. Cualquier otro se ignora.
  const estadoParam = unico(sp.estado);
  const partidoParam = unico(sp.partido);
  const estado = esEstado(estadoParam) ? estadoParam : undefined;
  const partido = partidoParam && partidoPorSlug(partidoParam) ? partidoParam : undefined;
  const casos = todosLosCasos({ estado, partido });
  const filtrado = Boolean(estado || partido);

  return (
    <div className="contenedor">
      <h1>Casos</h1>
      <p className="lectura">
        Ordenados de la situación más definitiva a la menos: primero las condenas firmes, al final los archivos.
      </p>

      <form className="filtros" method="get" action="/casos" role="search" aria-label="Filtrar casos">
        <label>
          Partido
          <select name="partido" defaultValue={partido ?? ""}>
            <option value="">Todos</option>
            {PARTIDOS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.siglas}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estado
          <select name="estado" defaultValue={estado ?? ""}>
            <option value="">Todos</option>
            {(Object.keys(ESTADOS) as Estado[]).map((e) => (
              <option key={e} value={e}>
                {ESTADOS[e].etiqueta}
              </option>
            ))}
          </select>
        </label>
        <button className="boton" type="submit">
          Filtrar
        </button>
        {filtrado && (
          <Link className="boton boton-secundario" href="/casos">
            Quitar filtros
          </Link>
        )}
      </form>

      <p aria-live="polite">
        {casos.length === 1 ? "1 caso" : `${casos.length} casos`}
        {filtrado ? " con estos filtros." : "."}
      </p>

      {casos.length > 0 ? (
        <ul className="casos">
          {casos.map((c) => (
            <FilaCaso key={c.slug} caso={c} />
          ))}
        </ul>
      ) : (
        <p>
          No hay casos con estos filtros todavía. Prueba con otro estado o <Link href="/casos">mira todos los casos</Link>.
        </p>
      )}
    </div>
  );
}
