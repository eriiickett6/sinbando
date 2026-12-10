import type { Metadata } from "next";
import Link from "next/link";
import { BarraReparto, Punto } from "@/components/Graficos";
import { idMunicipio, municipios } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { CifrasPartidos, Fuentes, Tarjetas } from "@/components/Contexto";
import { MUNICIPALES_2023 } from "@/lib/data/instituciones";

export const metadata: Metadata = {
  title: "Ayuntamientos: alcalde y concejales de cada municipio",
  description: "Los 8.131 ayuntamientos de España: quién es el alcalde, de qué partido y qué concejales tiene cada uno.",
};

const norma = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

type Busqueda = Promise<{ q?: string; provincia?: string }>;

export default async function Municipios({ searchParams }: { searchParams: Busqueda }) {
  const { q = "", provincia } = await searchParams;
  const datos = municipios();
  if (!datos) {
    return (
      <div className="contenedor pagina">
        <header className="pagina-cabeza">
          <h1>Ayuntamientos</h1>
          <p>Alcalde, concejales y partido de cada uno de los 8.131 municipios de España.</p>
        </header>
        <section className="bloque" aria-labelledby="t-28m">
          <h2 id="t-28m">Las últimas municipales, en toda España</h2>
          <p>
            Se votaron el {fechaLarga(MUNICIPALES_2023.fecha)}. {MUNICIPALES_2023.capitales} Las próximas son el{" "}
            {fechaLarga(MUNICIPALES_2023.proximas)}.
          </p>
          <CifrasPartidos
            unidad="concejales"
            filas={MUNICIPALES_2023.partidos.map((p) => ({
              clave: p.clave,
              siglas: p.siglas,
              valor: p.concejales,
              detalle: `${p.porcentaje.toLocaleString("es-ES")} % de los votos`,
            }))}
          />
          <Fuentes fuentes={MUNICIPALES_2023.fuentes} />
        </section>
        <Tarjetas titulo="Cómo se gobierna un ayuntamiento" items={MUNICIPALES_2023.comoFunciona} />
        <div className="panel">
          <h2>Busca tu municipio</h2>
          <p>
            El buscador de alcaldes y concejales se activa cuando el Ministerio de Política Territorial vuelve a publicar su registro (ahora
            está en mantenimiento). Mientras tanto, consulta el{" "}
            <a href="https://concejales.redsara.es/" rel="noopener" target="_blank">
              registro oficial de cargos locales
            </a>
            .
          </p>
        </div>
      </div>
    );
  }
  const todos = datos.municipios;
  const alcaldias = new Map<string, number>();
  for (const m of todos) {
    const f = familiaDe(m.alcalde?.partido);
    alcaldias.set(f.id, (alcaldias.get(f.id) ?? 0) + 1);
  }
  const partes = [...alcaldias.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => {
      const f = familia(id);
      return { nombre: f.nombre, valor: n, color: f.color };
    });
  const provincias = [...new Set(todos.map((m) => m.provincia))].sort((a, b) => a.localeCompare(b, "es"));
  const elegida = provincias.find((p) => p === provincia);
  const n = norma(q);
  const resultados =
    n || elegida
      ? todos
          .filter((m) => (!elegida || m.provincia === elegida) && (!n || norma(m.nombre).includes(n)))
          .sort((a, b) => Number(norma(b.nombre) === n) - Number(norma(a.nombre) === n) || a.nombre.localeCompare(b.nombre, "es"))
      : [];

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Ayuntamientos</h1>
        <p>
          {todos.length.toLocaleString("es-ES")} municipios con su alcalde y sus concejales. Datos del Ministerio de Política Territorial,
          actualizados el {fechaLarga(datos.actualizado.slice(0, 10))}.
        </p>
      </header>

      <section className="bloque" aria-labelledby="t-alcaldias">
        <h2 id="t-alcaldias">Alcaldías por partido</h2>
        <BarraReparto partes={partes} etiqueta="Alcaldías por partido" />
        <p className="nota">
          Se cuenta el partido por el que se presentó cada alcalde. Las candidaturas con siglas propias de un partido en su comunidad (PSC,
          PSdeG…) se suman a su partido.
        </p>
      </section>

      <form className="buscador-lista" action="/municipios" role="search">
        <label htmlFor="q">Busca tu pueblo o ciudad</label>
        <div>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Nombre del municipio" />
          <select name="provincia" defaultValue={elegida ?? ""} aria-label="Provincia">
            <option value="">Todas las provincias</option>
            {provincias.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button className="boton" type="submit">
            Buscar
          </button>
        </div>
      </form>

      {(n || elegida) && (
        <>
          <p className="contador-resultados">{resultados.length.toLocaleString("es-ES")} municipios</p>
          <ul className="lista-municipios">
            {resultados.slice(0, 300).map((m) => (
              <li key={idMunicipio(m)}>
                <Link href={`/municipios/${idMunicipio(m)}`}>{m.nombre}</Link>
                <span>{m.provincia}</span>
                {m.alcalde && (
                  <span className="municipio-alcalde">
                    <Punto color={familiaDe(m.alcalde.partido).color} />
                    {m.alcalde.partido}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {resultados.length > 300 && <p className="nota">Se muestran los 300 primeros. Afina la búsqueda.</p>}
        </>
      )}
    </div>
  );
}
