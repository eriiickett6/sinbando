import Link from "next/link";
import { BarraVoto } from "@/components/Graficos";
import { AUTONOMIAS } from "@/lib/data/gobiernos";
import { municipios, votacionesCongreso } from "@/lib/datos";
import { FAMILIAS, familiaDe, GRUPOS_CONGRESO, familiaDeGrupo } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { posicion, resultadoDe } from "@/lib/votaciones";

// En la ficha de un partido: dónde gobierna y cómo ha votado su grupo en el Congreso.
export function PoderPartido({ slug }: { slug: string }) {
  const fam = FAMILIAS.find((f) => f.partido === slug);
  if (!fam) return null;
  const ccaa = AUTONOMIAS.filter((a) => a.familia === fam.id);
  const mun = municipios();
  const alcaldias = mun && !mun.soloLista ? mun.municipios.filter((m) => familiaDe(m.alcalde?.partido).id === fam.id).length : null;
  const grupo = Object.keys(GRUPOS_CONGRESO).find((g) => familiaDeGrupo(g).id === fam.id);
  const votos = grupo ? (votacionesCongreso()?.votaciones ?? []).filter((v) => v.grupos?.[grupo]).slice(0, 8) : [];

  return (
    <div className="poder-partido">
      <section className="bloque" aria-labelledby="t-gobierna">
        <h2 id="t-gobierna">Dónde gobierna</h2>
        <ul className="recuento-tipos">
          <li>
            <b>{ccaa.length}</b> {ccaa.length === 1 ? "comunidad o ciudad autónoma" : "comunidades o ciudades autónomas"}
            {ccaa.length > 0 && `: ${ccaa.map((a) => a.nombre).join(", ")}`}
          </li>
          {alcaldias !== null && (
            <li>
              <b>{alcaldias.toLocaleString("es-ES")}</b> alcaldías
            </li>
          )}
        </ul>
        <p className="nota">
          Detalle en <Link href="/gobiernos">Quién gobierna dónde</Link> y en <Link href="/municipios">Ayuntamientos</Link>.
        </p>
      </section>
      {votos.length > 0 && grupo && (
        <section className="bloque" aria-labelledby="t-como-vota">
          <h2 id="t-como-vota">Cómo ha votado en el Congreso</h2>
          <ol className="lista-votaciones compacta">
            {votos.map((v) => (
              <li key={v.id}>
                <div className="votacion-meta">
                  <time dateTime={v.fecha}>{fechaLarga(v.fecha)}</time>
                  <span>
                    Su grupo: <b>{posicion(v.grupos![grupo])}</b>
                  </span>
                  <span className="resultado" data-aprobada={v.aprobada}>
                    {resultadoDe(v)}
                  </span>
                </div>
                <h3>
                  <Link href={`/votaciones/${v.id}`}>{v.titulo || v.encabezado}</Link>
                </h3>
                <BarraVoto totales={v.totales} />
              </li>
            ))}
          </ol>
          <p className="nota">
            <Link href="/votaciones">Todas las votaciones</Link>
          </p>
        </section>
      )}
    </div>
  );
}
