import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { TiraEstados } from "@/components/BarraEstados";
import { Insignia } from "@/components/Insignia";
import { estadosPorPartido } from "@/lib/consultas";
import { PARTIDOS, PARTIDOS_PENDIENTES } from "@/lib/data/partidos";
import { PARTIDOS_PROGRAMA } from "@/lib/data/programas";

export const metadata: Metadata = {
  title: "Casos de corrupción por partido: PP, PSOE, Vox y más",
  description: "Compara los casos documentados de cada partido: cuántos son, cuántos acabaron en condena firme y cuántos siguen abiertos. Con fuentes.",
};

export default function Partidos() {
  const filas = PARTIDOS.map((p) => {
    const datos = estadosPorPartido(p.slug);
    const total = datos.reduce((s, d) => s + d.total, 0);
    const firmes = datos.filter((d) => d.estado === "condena_firme" || d.estado === "condena_supremo").reduce((s, d) => s + d.total, 0);
    const escanos = PARTIDOS_PROGRAMA.find((x) => x.slug === p.slug)?.escanos;
    return { p, datos, total, firmes, escanos };
  }).sort((a, b) => (b.escanos ?? -1) - (a.escanos ?? -1) || b.total - a.total);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Casos de corrupción por partido</h1>
        <p>
          Un partido aparece aquí cuando tiene al menos un caso que cumple nuestro criterio. Que tenga menos fichas no
          significa que esté limpio: puede que aún no lo hayamos documentado.
        </p>
      </header>
      <ul className="partidos">
        {filas.map(({ p, datos, total, firmes, escanos }) => (
          <li key={p.slug} className="partido" data-partido={p.slug}>
            <div className="partido-cabeza">
              <Insignia clave={p.slug} siglas={p.siglas} />
              {escanos !== undefined ? (
                <span className="partido-escanos" title="Diputados tras el 29-N">
                  <b>{escanos}</b> {escanos === 1 ? "diputado" : "diputados"}
                </span>
              ) : (
                <span className="partido-escanos">{p.nota ? "Desaparecido" : "Sin escaño"}</span>
              )}
            </div>
            <Link href={`/partidos/${p.slug}`}>{p.nombre}</Link>
            <dl className="partido-cifras">
              <div>
                <dt>Casos</dt>
                <dd>{total}</dd>
              </div>
              <div>
                <dt>Con condena firme</dt>
                <dd>{firmes}</dd>
              </div>
            </dl>
            <TiraEstados datos={datos} alto={8} />
          </li>
        ))}
      </ul>
      <p className="aviso">
        En revisión, todavía sin fichas: {PARTIDOS_PENDIENTES.join(", ")}. Sus programas sí están en{" "}
        <Link href="/programas">qué te da y qué te quita cada partido</Link>. <Link href="/metodologia">Cómo elegimos los casos</Link>.
      </p>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
