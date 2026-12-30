import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraVoto, SinDatos } from "@/components/Graficos";
import { iniciativasCongreso, leyesAprobadas, votacionesCongreso } from "@/lib/datos";
import { fechaLarga } from "@/lib/formato";
import { PROXIMAS_CITAS } from "@/lib/data/gobiernos";
import { resultadoDe, tipoDe } from "@/lib/votaciones";

export const metadata: Metadata = {
  title: "Leyes aprobadas y derogadas en 2026 por el Congreso",
  description: "Qué leyes y decretos se han aprobado, cuáles ha tumbado el Congreso y qué estaba pendiente de votarse.",
};

const fechaCita = (f: string) => (f.length === 7 ? new Date(`${f}-01`).toLocaleDateString("es-ES", { month: "long", year: "numeric" }) : fechaLarga(f));

export default function Leyes() {
  const leyes = leyesAprobadas();
  const votos = votacionesCongreso();
  const iniciativas = iniciativasCongreso();
  const decretos = (votos?.votaciones ?? []).filter((v) => tipoDe(v) === "decretos" && /Convalidado|Derogado/.test(resultadoDe(v)));
  const derogados = decretos.filter((v) => !v.aprobada);
  const porTipo = new Map<string, number>();
  for (const i of iniciativas?.iniciativas ?? []) porTipo.set(i.tipo, (porTipo.get(i.tipo) ?? 0) + 1);
  const enTramite = (iniciativas?.iniciativas ?? []).filter((i) => !/cerrad|caducad/i.test(`${i.situacion} ${i.resultado ?? ""}`));

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Leyes: qué se aprueba, qué se deroga y qué viene</h1>
        <p>
          Todo sale de los datos abiertos del Congreso y se actualiza cada noche. Para ver qué votó cada partido en cada caso, entra en la
          votación.
        </p>
      </header>

      <section className="bloque" aria-labelledby="t-proximo">
        <h2 id="t-proximo">Lo próximo</h2>
        <ol className="citas">
          {PROXIMAS_CITAS.map((c) => (
            <li key={c.fecha + c.texto}>
              <time dateTime={c.fecha}>{fechaCita(c.fecha)}</time>
              <span>{c.texto}</span>
            </li>
          ))}
        </ol>
        <p className="nota">
          {enTramite.length > 0
            ? `${enTramite.length} iniciativas siguen en tramitación.`
            : "Con la disolución de las Cortes, todas las iniciativas que estaban en tramitación caducaron. Las nuevas Cortes empiezan de cero."}
        </p>
      </section>
      <Anuncio hueco="horizontal" />

      <section className="bloque" aria-labelledby="t-leyes">
        <h2 id="t-leyes">Leyes y decretos publicados</h2>
        {!leyes ? (
          <SinDatos que="leyes" />
        ) : (
          <ul className="lista-leyes">
            {leyes.leyes.slice(0, 60).map((l) => (
              <li key={l.titulo}>
                <span className="etiqueta-ley">{l.tipo.replace("Leyes organicas", "Ley orgánica").replace("Leyes", "Ley").replace("Reales decretos", "Real decreto ley")}</span>
                <a href={l.pdf} rel="noopener">
                  {l.titulo}
                </a>
                {l.fecha && <time dateTime={l.fecha}>{fechaLarga(l.fecha)}</time>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bloque" aria-labelledby="t-derogados">
        <h2 id="t-derogados">Decretos ley que el Congreso tumbó</h2>
        <p>
          Un decreto ley entra en vigor al publicarse, pero el Congreso tiene 30 días para convalidarlo. Si vota en contra, queda derogado.
          En esta legislatura: {decretos.length} votaciones de convalidación, {derogados.length} derogados.
        </p>
        <ul className="lista-votaciones compacta">
          {derogados.map((v) => (
            <li key={v.id}>
              <div className="votacion-meta">
                <time dateTime={v.fecha}>{fechaLarga(v.fecha)}</time>
                <span className="resultado" data-aprobada="false">
                  Derogado
                </span>
              </div>
              <h3>
                <Link href={`/votaciones/${v.id}`}>{v.titulo}</Link>
              </h3>
              <BarraVoto totales={v.totales} />
            </li>
          ))}
        </ul>
      </section>

      {iniciativas && (
        <section className="bloque" aria-labelledby="t-iniciativas">
          <h2 id="t-iniciativas">Iniciativas de la legislatura</h2>
          <ul className="recuento-tipos">
            {[...porTipo.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([t, n]) => (
                <li key={t}>
                  <b>{n}</b> {t}
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
