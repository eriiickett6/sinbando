import type { Metadata } from "next";
import Link from "next/link";
import { Punto } from "@/components/Graficos";
import { Sello } from "@/components/Sello";
import { IMPORTES, METODO_IMPORTES, type Importe } from "@/lib/data/importes";
import { casoPorSlug, partidoPorSlug, todosLosCasos } from "@/lib/consultas";
import { familiaDe } from "@/lib/familias";

export const metadata: Metadata = {
  title: "Cuánto dinero ha costado la corrupción por partido",
  description: "El dinero que han fijado los tribunales en cada caso de corrupción, partido por partido. Solo cuentan las sentencias firmes.",
};

const euros = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 0 }) + " €";
const millones = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("es-ES", { maximumFractionDigits: 1 })} millones de €` : euros(n));

function reparto(i: Importe): [string, number][] {
  if (i.porPartido) return Object.entries(i.porPartido);
  const caso = casoPorSlug(i.slug);
  return caso ? [[caso.partidos[0], i.euros]] : [];
}

export default function Dinero() {
  const firmes = IMPORTES.filter((i) => i.firmeza === "firme");
  const noFirmes = IMPORTES.filter((i) => i.firmeza === "no_firme");
  const totales = new Map<string, { total: number; casos: { i: Importe; parte: number }[] }>();
  for (const i of firmes) {
    for (const [p, parte] of reparto(i)) {
      const t = totales.get(p) ?? { total: 0, casos: [] };
      t.total += parte;
      t.casos.push({ i, parte });
      totales.set(p, t);
    }
  }
  const pendientes = new Map<string, number>();
  for (const i of noFirmes) for (const [p, parte] of reparto(i)) pendientes.set(p, (pendientes.get(p) ?? 0) + parte);
  const total = firmes.reduce((s, i) => s + i.euros, 0);
  const ranking = [...totales.entries()].sort((a, b) => b[1].total - a[1].total);
  const max = ranking[0]?.[1].total ?? 1;
  const casosPorPartido = new Map<string, number>();
  for (const c of todosLosCasos()) for (const p of c.partidos) casosPorPartido.set(p, (casosPorPartido.get(p) ?? 0) + 1);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Cuánto dinero ha costado la corrupción</h1>
        <p>
          Lo que los tribunales han fijado en sentencias firmes en los casos de esta web: dinero desviado, malversado, defraudado, cobrado en
          comisiones o devuelto por los partidos. En total, al menos <strong>{millones(total)}</strong>.
        </p>
      </header>

      <section className="bloque aviso-dinero" aria-labelledby="t-metodo">
        <h2 id="t-metodo">Cómo se cuenta</h2>
        <ul>
          {METODO_IMPORTES.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="t-partidos">
        <h2 id="t-partidos">Por partido, con sentencia firme</h2>
        <ol className="ranking-dinero">
          {ranking.map(([slug, t]) => {
            const p = partidoPorSlug(slug);
            const color = familiaDe(p?.siglas ?? slug).color;
            const sinCifra = (casosPorPartido.get(slug) ?? 0) - new Set(t.casos.map((c) => c.i.slug)).size;
            return (
              <li key={slug}>
                <div className="ranking-cabeza">
                  <h3>
                    <Punto color={color} /> <Link href={`/partidos/${slug}`}>{p?.siglas ?? slug}</Link>
                  </h3>
                  <strong>{millones(t.total)}</strong>
                </div>
                <svg className="ranking-barra" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">
                  <rect x="0" y="0" width={Math.max(0.6, (t.total / max) * 100)} height="4" fill={color} />
                </svg>
                <ul>
                  {t.casos
                    .sort((a, b) => b.parte - a.parte)
                    .map(({ i, parte }) => (
                      <li key={i.slug}>
                        <Link href={`/casos/${i.slug}`}>{casoPorSlug(i.slug)?.titulo}</Link>: {i.aproximado ? "unos " : ""}
                        {euros(parte)}. <span>{i.concepto}.</span>
                      </li>
                    ))}
                </ul>
                {pendientes.get(slug) ? (
                  <p className="nota">
                    Sin firmeza o en revisión (no sumado arriba): {millones(pendientes.get(slug)!)}. Detalle más abajo.
                  </p>
                ) : null}
                {sinCifra > 0 && <p className="nota">Además, {sinCifra} casos de este partido en la web sin cifra firme que se pueda sumar.</p>}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="bloque" aria-labelledby="t-nofirme">
        <h2 id="t-nofirme">Pendiente de firmeza o en revisión (no se suma)</h2>
        <ul className="lista-nofirme">
          {noFirmes.map((i) => {
            const c = casoPorSlug(i.slug);
            return (
              <li key={i.slug}>
                {c && <Sello estado={c.estado} />}
                <Link href={`/casos/${i.slug}`}>{c?.titulo}</Link>: {i.aproximado ? "unos " : ""}
                {millones(i.euros)}. <span>{i.concepto}.</span>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="nota">
        Las cifras y su fuente están en la ficha de cada caso. Si ves un error, <Link href="/rectificar">pide una rectificación</Link>.
      </p>
    </div>
  );
}
