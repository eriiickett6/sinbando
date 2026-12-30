import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraReparto, Punto } from "@/components/Graficos";
import { idMunicipio, municipios } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { CifrasPartidos, Fuentes, Tarjetas } from "@/components/Contexto";
import { MUNICIPALES_2023 } from "@/lib/data/instituciones";

export const metadata: Metadata = {
  title: "Quién es el alcalde de mi pueblo: buscador de ayuntamientos",
  description: "Busca cualquiera de los 8.132 ayuntamientos de España: alcalde, partido, concejales y contratos, según los datos que hay de cada uno.",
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
          <p>Alcalde, concejales y partido de cada uno de los municipios de España.</p>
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
        <Anuncio hueco="horizontal" />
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
  const conCargos = !datos.soloLista && todos.some((m) => m.alcalde);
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
  const porProvincia = new Map<string, number>();
  for (const m of todos) porProvincia.set(m.provincia, (porProvincia.get(m.provincia) ?? 0) + 1);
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
          Los {todos.length.toLocaleString("es-ES")} municipios de España.{" "}
          {conCargos
            ? `Con su alcalde y sus concejales, según el Ministerio de Política Territorial (actualizado el ${fechaLarga(datos.actualizado.slice(0, 10))}).`
            : "Lista oficial del INE a 1 de enero de 2026. El alcalde y los concejales de cada uno se añaden cuando el Ministerio de Política Territorial vuelva a publicar su registro, que ahora está en mantenimiento."}
        </p>
      </header>

      {conCargos ? (
        <section className="bloque" aria-labelledby="t-alcaldias">
          <h2 id="t-alcaldias">Alcaldías por partido</h2>
          <BarraReparto partes={partes} etiqueta="Alcaldías por partido" />
          <p className="nota">
            Se cuenta el partido por el que se presentó cada alcalde. Las candidaturas con siglas propias de un partido en su comunidad (PSC,
            PSdeG…) se suman a su partido.
          </p>
        </section>
      ) : (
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
      )}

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
            {resultados.slice(0, elegida && !n ? 1000 : 300).map((m) => (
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
          {resultados.length > (elegida && !n ? 1000 : 300) && <p className="nota">Se muestran los 300 primeros. Afina la búsqueda.</p>}
        </>
      )}

      {!n && !elegida && (
        <section className="bloque" aria-labelledby="t-provincias">
          <h2 id="t-provincias">Todos los municipios, por provincia</h2>
          <ul className="rejilla-provincias">
            {provincias.map((p) => (
              <li key={p}>
                <Link href={`/municipios?provincia=${encodeURIComponent(p)}`}>{p}</Link>
                <span>{porProvincia.get(p)?.toLocaleString("es-ES")} municipios</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Tarjetas titulo="Cómo se gobierna un ayuntamiento" items={MUNICIPALES_2023.comoFunciona} />
      <Tarjetas titulo="Dónde se publica lo que aprueba cada ayuntamiento" items={MUNICIPALES_2023.dondeSePublica} />
    </div>
  );
}
