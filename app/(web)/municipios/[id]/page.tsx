import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraReparto, Punto } from "@/components/Graficos";
import { municipioPorId, municipios } from "@/lib/datos";
import { familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const m = municipioPorId((await params).id);
  if (!m) return { title: "Municipio no encontrado" };
  return {
    title: `${m.nombre}: alcalde y concejales`,
    description: `Quién gobierna en ${m.nombre} (${m.provincia}): alcalde, partido y concejales del ayuntamiento.`,
  };
}

export default async function Municipio({ params }: { params: Params }) {
  const m = municipioPorId((await params).id);
  if (!m) notFound();
  const actualizado = municipios()?.actualizado;
  const porLista = new Map<string, number>();
  for (const c of m.cargos) porLista.set(c.partido || "Sin lista", (porLista.get(c.partido || "Sin lista") ?? 0) + 1);
  const partes = [...porLista.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => ({ nombre: p, valor: n, color: familiaDe(p).color }));
  const orden = (c: string) => (/^alcald|^presidente/i.test(c) ? 0 : /teniente/i.test(c) ? 1 : 2);
  const cargos = [...m.cargos].sort((a, b) => orden(a.cargo) - orden(b.cargo) || a.partido.localeCompare(b.partido, "es"));
  const fam = familiaDe(m.alcalde?.partido);

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/municipios">Ayuntamientos</Link></li>
          <li><Link href={`/municipios?provincia=${encodeURIComponent(m.provincia)}`}>{m.provincia}</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{m.nombre}</h1>
        <p>
          {m.provincia}
          {m.ccaa ? `, ${m.ccaa}` : ""}. {m.cargos.length} cargos electos.
        </p>
      </header>

      {m.alcalde && (
        <section className="tarjeta-alcalde" aria-label="Alcaldía">
          <p>Gobierna</p>
          <strong>{m.alcalde.nombre}</strong>
          <span>
            <Punto color={fam.color} /> {m.alcalde.cargo}, {m.alcalde.partido}
            {fam.partido && (
              <>
                {" · "}
                <Link href={`/partidos/${fam.partido}`}>ficha del partido</Link>
              </>
            )}
          </span>
        </section>
      )}

      <section className="bloque" aria-labelledby="t-pleno">
        <h2 id="t-pleno">Así está repartido el pleno</h2>
        <BarraReparto partes={partes} etiqueta="Concejales por lista" />
      </section>

      <section className="bloque" aria-labelledby="t-concejales">
        <h2 id="t-concejales">Concejales</h2>
        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Cargo</th>
                <th scope="col">Lista</th>
              </tr>
            </thead>
            <tbody>
              {cargos.map((c, i) => (
                <tr key={c.nombre + i}>
                  <th scope="row">{c.nombre}</th>
                  <td>{c.cargo}</td>
                  <td>
                    <Punto color={familiaDe(c.partido).color} /> {c.partido}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="nota">
        Fuente: Ministerio de Política Territorial, consulta de alcaldes y concejales del mandato 2023-2027
        {actualizado ? `, descargada el ${fechaLarga(actualizado.slice(0, 10))}` : ""}. Las votaciones de los plenos municipales no se
        publican en un registro común; cada ayuntamiento cuelga sus actas en su web o sede electrónica.
      </p>
    </div>
  );
}
