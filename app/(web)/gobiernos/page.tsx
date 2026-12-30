import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraReparto, Punto } from "@/components/Graficos";
import { Hemiciclo } from "@/components/Hemiciclo";
import { CifrasPartidos, Fuentes } from "@/components/Contexto";
import { MUNICIPALES_2023 } from "@/lib/data/instituciones";
import { AUTONOMIAS, AUTONOMIAS_FUENTE, CAPITALES, GOBIERNO_CENTRAL, PROXIMAS_CITAS } from "@/lib/data/gobiernos";
import { idMunicipio, municipios, type Municipio } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Quién gobierna en cada comunidad autónoma en 2026",
  description: "Mapa de quién gobierna en España: presidente y partido de cada comunidad autónoma, alcaldes de las capitales y apoyos de cada gobierno.",
};

const norma = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
const variantes = (t: string) => t.split("/").map(norma);

function capitales(lista: Municipio[]) {
  return CAPITALES.map((c) => {
    const nombres = variantes(c);
    const m = lista.find((x) => variantes(x.nombre).some((v) => nombres.includes(v)));
    return { capital: c, municipio: m };
  });
}

export default function Gobiernos() {
  const central = familia(GOBIERNO_CENTRAL.familia);
  const todosMun = municipios();
  const datosMun = todosMun && !todosMun.soloLista ? todosMun : undefined;
  const porFamiliaCcaa = new Map<string, number>();
  for (const a of AUTONOMIAS) porFamiliaCcaa.set(a.familia, (porFamiliaCcaa.get(a.familia) ?? 0) + 1);
  const alcaldias = new Map<string, number>();
  for (const m of datosMun?.municipios ?? []) {
    const f = familiaDe(m.alcalde?.partido);
    alcaldias.set(f.id, (alcaldias.get(f.id) ?? 0) + 1);
  }
  const caps = datosMun ? capitales(datosMun.municipios) : [];

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Quién gobierna en España, comunidad por comunidad</h1>
        <p>El Gobierno de España, las 17 comunidades, Ceuta y Melilla, las capitales de provincia y cada uno de los ayuntamientos.</p>
      </header>

      <div className="dos-columnas">
      <section className="bloque gobierno-central" aria-labelledby="t-central">
        <h2 id="t-central">Gobierno de España</h2>
        <p className="gobierno-presidente">
          <Punto color={central.color} /> <strong>{GOBIERNO_CENTRAL.presidente}</strong> ({central.nombre})
        </p>
        <p>{GOBIERNO_CENTRAL.formula}</p>
        <p>{GOBIERNO_CENTRAL.siguiente}</p>
        <p className="nota">
          Revisado el {fechaLarga(GOBIERNO_CENTRAL.revisado)}.{" "}
          {GOBIERNO_CENTRAL.fuentes.map((f, i) => (
            <span key={f.url}>
              {i > 0 && " · "}
              <a href={f.url} rel="noopener">
                {f.titulo}
              </a>
            </span>
          ))}
          . <Link href="/sueldos">Cuánto cobra cada ministro</Link>. Mira también los <Link href="/pactos">pactos</Link> y las <Link href="/leyes">próximas votaciones</Link>.
        </p>
      </section>
      <Anuncio hueco="horizontal" />
      <aside>
        <div className="panel">
          <h2>El nuevo Congreso</h2>
          <Hemiciclo />
          <p>
            Mayoría absoluta: 176. PP, Vox y UPN suman 186. <Link href="/negociacion">Cómo va la negociación</Link>.
          </p>
        </div>
        <div className="panel">
          <h2>Próximas fechas</h2>
          <ul>
            {PROXIMAS_CITAS.map((c) => (
              <li key={c.fecha}>
                <strong>{c.fecha.length > 7 ? fechaLarga(c.fecha) : "Enero de 2027"}:</strong> {c.texto}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      </div>

      <section className="bloque" aria-labelledby="t-ccaa">
        <h2 id="t-ccaa">Comunidades y ciudades autónomas</h2>
        <BarraReparto
          etiqueta="Presidencias autonómicas por partido"
          partes={[...porFamiliaCcaa.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ nombre: familia(id).nombre, valor: n, color: familia(id).color }))}
        />
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Comunidad</th>
                <th scope="col">Preside</th>
                <th scope="col">Cómo gobierna</th>
                <th scope="col">Próximas elecciones</th>
              </tr>
            </thead>
            <tbody>
              {AUTONOMIAS.map((a) => (
                <tr key={a.slug}>
                  <th scope="row">{a.nombre}</th>
                  <td>
                    <Punto color={familia(a.familia).color} /> {a.presidente} ({a.siglas}, desde {a.desde})
                  </td>
                  <td>{a.formula}</td>
                  <td>{a.elecciones}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="nota">
          Fuente:{" "}
          <a href={AUTONOMIAS_FUENTE.url} rel="noopener">
            {AUTONOMIAS_FUENTE.titulo}
          </a>
          , revisado el {fechaLarga(AUTONOMIAS_FUENTE.revisado)}. Los escaños de cada partido en cada parlamento, en <Link href="/parlamentos">Parlamentos autonómicos</Link>. La deuda de cada comunidad, en <Link href="/comunidades">Deuda</Link>.
        </p>
      </section>

      <section className="bloque" aria-labelledby="t-mun">
        <h2 id="t-mun">Ayuntamientos</h2>
        {datosMun ? (
          <>
            <p>
              Alcaldías de los {datosMun.municipios.length.toLocaleString("es-ES")} municipios según el partido del alcalde. Busca el tuyo en{" "}
              <Link href="/municipios">Ayuntamientos</Link>.
            </p>
            <BarraReparto
              etiqueta="Alcaldías por partido"
              partes={[...alcaldias.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ nombre: familia(id).nombre, valor: n, color: familia(id).color }))}
            />
            <h3>Capitales de provincia</h3>
            <ul className="lista-capitales">
              {caps.map(({ capital, municipio }) => (
                <li key={capital}>
                  {municipio ? (
                    <>
                      <Link href={`/municipios/${idMunicipio(municipio)}`}>{municipio.nombre}</Link>
                      <span>
                        <Punto color={familiaDe(municipio.alcalde?.partido).color} /> {municipio.alcalde?.nombre ?? "Sin datos"}
                        {municipio.alcalde ? ` (${municipio.alcalde.partido})` : ""}
                      </span>
                    </>
                  ) : (
                    <span>{capital}</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p>
              Resultado de las municipales del {fechaLarga(MUNICIPALES_2023.fecha)} en toda España. Las próximas son el{" "}
              {fechaLarga(MUNICIPALES_2023.proximas)}. {MUNICIPALES_2023.capitales}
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
            <p>
              El alcalde de cada uno de los {MUNICIPALES_2023.municipios.toLocaleString("es-ES")} municipios aparecerá aquí cuando el
              Ministerio de Política Territorial vuelva a publicar sus datos. Más en <Link href="/municipios">Ayuntamientos</Link>.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
