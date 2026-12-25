import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraReparto, Punto } from "@/components/Graficos";
import { diputadosAutonomicos } from "@/lib/datos";
import { AUTONOMIAS, PARLAMENTOS, PARLAMENTOS_FUENTE } from "@/lib/data/gobiernos";
import { familia } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Parlamentos autonómicos: escaños de cada partido",
  description: "Cuántos diputados tiene cada partido en los 17 parlamentos autonómicos y en las asambleas de Ceuta y Melilla.",
};

export default function Parlamentos() {
  const dips = diputadosAutonomicos();
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Parlamentos autonómicos</h1>
        <p>
          Los diputados de cada partido en los 17 parlamentos y en las asambleas de Ceuta y Melilla, según las últimas elecciones. Quién
          preside cada comunidad está en <Link href="/gobiernos">Quién gobierna dónde</Link>.
        </p>
      </header>
      <div className="parlamentos">
        {PARLAMENTOS.map((p) => {
          const total = p.reparto.reduce((s, [, n]) => s + n, 0);
          const mayoria = Math.floor(total / 2) + 1;
          const gob = AUTONOMIAS.find((a) => a.slug === p.comunidad);
          return (
            <section key={p.comunidad} className="parlamento" aria-labelledby={`p-${p.comunidad}`}>
              <h2 id={`p-${p.comunidad}`}>
                <Link href={`/parlamentos/${p.comunidad}`}>{p.nombre}</Link>
              </h2>
              <p className="parlamento-datos">
                {total} escaños · mayoría absoluta {mayoria} · elecciones: {p.ultimas}
              </p>
              <BarraReparto etiqueta={`Escaños en ${p.nombre}`} partes={p.reparto.map(([s, n, f]) => ({ nombre: s, valor: n, color: familia(f).color }))} />
              {gob && (
                <p className="parlamento-gobierno">
                  <Punto color={familia(gob.familia).color} /> Preside {gob.presidente} ({gob.siglas}). {gob.formula}.
                </p>
              )}
              <p className="nota">
                <Link href={`/parlamentos/${p.comunidad}`}>
                  {(dips?.parlamentos[p.comunidad]?.length ?? 0) >= p.reparto.reduce((s, [, n]) => s + n, 0) * 0.9
                    ? `Ver los ${dips!.parlamentos[p.comunidad].length} diputados`
                    : "Escaños y gobierno"}
                </Link>
                . Sesiones y votaciones en la{" "}
                <a href={p.web} rel="noopener">
                  web oficial
                </a>
                .
              </p>
            </section>
          );
        })}
      </div>
      <p className="nota">
        Fuente:{" "}
        <a href={PARLAMENTOS_FUENTE.url} rel="noopener">
          {PARLAMENTOS_FUENTE.titulo}
        </a>
        , revisado el {fechaLarga(PARLAMENTOS_FUENTE.revisado)}. Son los escaños obtenidos por cada candidatura; si algún diputado cambia
        después de grupo, el reparto en la cámara puede variar.
      </p>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
