import Link from "next/link";
import { FilaCaso } from "@/components/FilaCaso";
import { GraficoDeuda } from "@/components/GraficoDeuda";
import { Sello } from "@/components/Sello";
import { recuentoPorEstado, todosLosCasos } from "@/lib/consultas";
import { DEUDA_FUENTE, DEUDA_TOTAL } from "@/lib/data/deuda";
import { PARTIDOS } from "@/lib/data/partidos";
import { numero } from "@/lib/formato";

export default function Portada() {
  const casos = todosLosCasos();
  const recuento = recuentoPorEstado();

  return (
    <div className="contenedor">
      <section className="portada" aria-labelledby="titulo-portada">
        <h1 id="titulo-portada">Lo bueno y lo malo de todos.</h1>
        <span className="sello sello-grande sello-marca">Con papeles</span>
        <p>
          Casos de corrupción, deuda y pactos de todos los partidos. Cada dato va con su sentencia o su documento
          oficial, y cada caso dice en qué punto está: condenado, en juicio o archivado.
        </p>
      </section>

      <section className="estados" aria-labelledby="titulo-estados">
        <h2 id="titulo-estados">En qué punto están los {casos.length} casos</h2>
        <ul className="estados-lista">
          {recuento.map((r) => (
            <li key={r.estado}>
              <Link href={`/casos?estado=${r.estado}`}>
                <Sello estado={r.estado} />
                <span className="cuenta">{r.total}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="titulo-casos">
        <div className="bloque-cabeza">
          <h2 id="titulo-casos">Casos</h2>
          <Link href="/casos">Filtrar por partido o estado</Link>
        </div>
        <ul className="casos">
          {casos.map((c) => (
            <FilaCaso key={c.slug} caso={c} />
          ))}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="titulo-deuda">
        <div className="bloque-cabeza">
          <h2 id="titulo-deuda">Lo que deben las comunidades</h2>
          <Link href="/comunidades">Ver todas las cifras</Link>
        </div>
        <p className="lectura">
          Las comunidades autónomas deben {numero(DEUDA_TOTAL.ccaaMillones)} millones de euros, el{" "}
          {numero(DEUDA_TOTAL.ccaaPctPib, 1)} % del PIB. La ley fija un máximo del {DEUDA_TOTAL.limiteLegalPct} % y
          solo cinco lo cumplen. Datos del {DEUDA_FUENTE.periodo}.
        </p>
        <GraficoDeuda />
      </section>

      <section className="bloque" aria-labelledby="titulo-partidos">
        <div className="bloque-cabeza">
          <h2 id="titulo-partidos">Partidos</h2>
          <Link href="/metodologia">Por qué estos partidos</Link>
        </div>
        <ul className="partidos">
          {PARTIDOS.map((p) => {
            const total = todosLosCasos({ partido: p.slug }).length;
            return (
              <li key={p.slug}>
                <Link href={`/partidos/${p.slug}`}>{p.siglas}</Link>
                <span>
                  {total} {total === 1 ? "caso" : "casos"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
