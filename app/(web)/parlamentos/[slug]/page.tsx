import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraReparto, Punto } from "@/components/Graficos";
import { AUTONOMIAS, PARLAMENTOS } from "@/lib/data/gobiernos";
import { diputadosAutonomicos } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = PARLAMENTOS.find((x) => x.comunidad === slug);
  return p ? { title: `${p.nombre}: diputados`, description: `Escaños de cada partido y diputados de ${p.nombre}.` } : { title: "Parlamento no encontrado" };
}

export default async function Parlamento({ params }: { params: Params }) {
  const { slug } = await params;
  const p = PARLAMENTOS.find((x) => x.comunidad === slug);
  if (!p) notFound();
  const gob = AUTONOMIAS.find((a) => a.slug === slug);
  const datos = diputadosAutonomicos();
  const total = p.reparto.reduce((s, [, n]) => s + n, 0);
  // Wikidata está incompleto en muchos parlamentos: una lista a medias confunde más que ayuda,
  // así que solo se enseña si están localizados al menos el 90 % de los escaños.
  const encontrados = datos?.parlamentos[slug] ?? [];
  const lista = encontrados.length >= total * 0.9 ? encontrados : [];
  const porPartido = new Map<string, typeof lista>();
  for (const d of lista) {
    const k = d.grupo ?? d.partido ?? "Sin dato";
    porPartido.set(k, [...(porPartido.get(k) ?? []), d]);
  }

  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/parlamentos">Parlamentos autonómicos</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{p.nombre}</h1>
        <p>
          {total} escaños. Últimas elecciones: {p.ultimas}.
          {gob && ` Preside ${gob.presidente} (${gob.siglas}). ${gob.formula}.`}
        </p>
      </header>
      <BarraReparto etiqueta={`Escaños en ${p.nombre}`} partes={p.reparto.map(([s, n, f]) => ({ nombre: s, valor: n, color: familia(f).color }))} />

      <section className="bloque" aria-labelledby="t-diputados">
        <h2 id="t-diputados">Diputados</h2>
        {lista.length === 0 ? (
          <p className="nota">
            Todavía no tenemos la lista completa de diputados de este parlamento. Mientras tanto, la oficial está en la{" "}
            <a href={p.web} rel="noopener">
              web del {p.nombre}
            </a>
            .
          </p>
        ) : (
          <>
            <p className="nota">
              {lista.length} de {total} diputados localizados en Wikidata
              {datos ? `, actualizado el ${fechaLarga(datos.actualizado.slice(0, 10))}` : ""}.
              {lista.length < total && " Puede faltar alguien o haber cambios recientes; la lista oficial está en la web del parlamento."}
            </p>
            <div className="provincias-diputados">
              {[...porPartido.entries()]
                .sort((a, b) => b[1].length - a[1].length)
                .map(([g, ds]) => (
                  <section key={g} aria-label={g}>
                    <h3>
                      <span>
                        <Punto color={familiaDe(g).color} /> {g}
                      </span>
                      <span>{ds.length}</span>
                    </h3>
                    <ul>
                      {ds.map((d) => (
                        <li key={d.wikidata}>
                          <Punto color={familiaDe(d.partido ?? g).color} />
                          <span>{d.nombre}</span>
                          {d.partido && d.partido !== g && <em>{d.partido}</em>}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          </>
        )}
      </section>

      <section className="bloque" aria-labelledby="t-votaciones">
        <h2 id="t-votaciones">Votaciones</h2>
        <p>
          Las votaciones de este parlamento se publican en su{" "}
          <a href={p.web} rel="noopener">
            web oficial
          </a>
          , en el diario de sesiones de cada pleno. No hay datos abiertos comunes para todos los parlamentos autonómicos, así que aquí no se
          cargan automáticamente.
        </p>
      </section>
    </div>
  );
}
