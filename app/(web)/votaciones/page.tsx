import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraVoto, Punto, SinDatos } from "@/components/Graficos";
import { votacionesCongreso } from "@/lib/datos";
import { familiaDeGrupo, nombreGrupo } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { TIPOS, coincide, posicion, resultadoDe, tipoDe, type TipoVotacion } from "@/lib/votaciones";

export const metadata: Metadata = {
  title: "Qué ha votado cada partido en el Congreso",
  description: "Buscador de votaciones del Congreso: qué votaron PP, PSOE, Vox, Sumar, Junts, ERC, PNV y EH Bildu en cada ley y decreto, y cada diputado.",
};

const POR_PAGINA = 25;
type Busqueda = Promise<{ q?: string; tipo?: string; resultado?: string; p?: string }>;

export default async function Votaciones({ searchParams }: { searchParams: Busqueda }) {
  const { q = "", tipo, resultado, p } = await searchParams;
  const datos = votacionesCongreso();
  if (!datos) {
    return (
      <div className="contenedor pagina">
        <h1>Qué ha votado cada partido en el Congreso</h1>
        <SinDatos que="votaciones" />
      </div>
    );
  }
  const tipoValido = TIPOS.some((t) => t.id === tipo) ? (tipo as TipoVotacion) : undefined;
  const filtradas = datos.votaciones.filter(
    (v) =>
      coincide(v, q) &&
      (!tipoValido || tipoDe(v) === tipoValido) &&
      (resultado !== "aprobadas" || v.aprobada) &&
      (resultado !== "rechazadas" || !v.aprobada),
  );
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const pagina = Math.min(Math.max(1, Number(p) || 1), paginas);
  const vista = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const enlace = (cambios: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const base = { q, tipo: tipoValido, resultado, ...cambios };
    for (const [k, v] of Object.entries(base)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/votaciones?${s}` : "/votaciones";
  };

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Qué ha votado cada partido en el Congreso</h1>
        <p>
          {datos.votaciones.length.toLocaleString("es-ES")} votaciones del Pleno de la {datos.legislatura} Legislatura, con lo que votó cada
          grupo y cada diputado. Datos abiertos del Congreso, actualizados el {fechaLarga(datos.actualizado.slice(0, 10))}. ¿Con quién coincides tú? <Link href="/test">Haz el test</Link>.
        </p>
      </header>

      <form className="buscador-lista" action="/votaciones" role="search">
        <label htmlFor="q">Buscar una votación</label>
        <div>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Vivienda, amnistía, pensiones, 121/000079…" />
          {tipoValido && <input type="hidden" name="tipo" value={tipoValido} />}
          {resultado && <input type="hidden" name="resultado" value={resultado} />}
          <button className="boton" type="submit">
            Buscar
          </button>
        </div>
      </form>

      <nav className="filtros-chips" aria-label="Tipo de votación">
        <Link className="chip" href={enlace({ tipo: undefined, p: undefined })} aria-current={!tipoValido ? "true" : undefined}>
          Todas
        </Link>
        {TIPOS.map((t) => (
          <Link key={t.id} className="chip" href={enlace({ tipo: t.id, p: undefined })} aria-current={tipoValido === t.id ? "true" : undefined}>
            {t.etiqueta}
          </Link>
        ))}
        <span className="chips-separador" aria-hidden="true" />
        <Link className="chip" href={enlace({ resultado: resultado === "aprobadas" ? undefined : "aprobadas", p: undefined })} aria-current={resultado === "aprobadas" ? "true" : undefined}>
          Aprobadas
        </Link>
        <Link className="chip" href={enlace({ resultado: resultado === "rechazadas" ? undefined : "rechazadas", p: undefined })} aria-current={resultado === "rechazadas" ? "true" : undefined}>
          Rechazadas
        </Link>
      </nav>

      <p className="contador-resultados">
        {filtradas.length.toLocaleString("es-ES")} votaciones{q && <> con «{q}»</>}
      </p>

      <ol className="lista-votaciones">
        {vista.map((v) => {
          const res = resultadoDe(v);
          return (
            <li key={v.id}>
              <div className="votacion-meta">
                <time dateTime={v.fecha}>{fechaLarga(v.fecha)}</time>
                <span>{v.encabezado.replace(/\.$/, "")}</span>
                <span className="resultado" data-aprobada={v.aprobada}>
                  {res}
                </span>
              </div>
              <h2>
                <Link href={`/votaciones/${v.id}`}>{v.titulo || v.encabezado}</Link>
              </h2>
              {v.subtitulo && <p className="votacion-sub">{v.subtitulo}</p>}
              <BarraVoto totales={v.totales} />
              <p className="votacion-cifras">
                <span>{v.totales.si} sí</span>
                <span>{v.totales.no} no</span>
                <span>{v.totales.abst} abstenciones</span>
              </p>
              {v.grupos && (
                <ul className="votacion-grupos">
                  {Object.entries(v.grupos)
                    .sort((a, b) => b[1].S + b[1].N + b[1].A - (a[1].S + a[1].N + a[1].A))
                    .map(([g, c]) => (
                      <li key={g} data-pos={posicion(c)}>
                        <Punto color={familiaDeGrupo(g).color} />
                        {nombreGrupo(g)}: <b>{posicion(c)}</b>
                      </li>
                    ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      {paginas > 1 && (
        <nav className="paginacion" aria-label="Páginas">
          {pagina > 1 && <Link href={enlace({ p: String(pagina - 1) })}>Anteriores</Link>}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas && <Link href={enlace({ p: String(pagina + 1) })}>Siguientes</Link>}
        </nav>
      )}
      <Anuncio hueco="horizontal" />
    </div>
  );
}
