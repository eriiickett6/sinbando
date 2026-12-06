import type { Metadata } from "next";
import Link from "next/link";
import { BarraReparto, Punto } from "@/components/Graficos";
import { AUTONOMIAS, AUTONOMIAS_FUENTE, CAPITALES, GOBIERNO_CENTRAL } from "@/lib/data/gobiernos";
import { idMunicipio, municipios, type Municipio } from "@/lib/datos";
import { familia, familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Quién gobierna dónde",
  description: "Qué partido gobierna en España, en cada comunidad autónoma, en cada capital de provincia y en cada ayuntamiento.",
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
  const datosMun = municipios();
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
        <h1>Quién gobierna dónde</h1>
        <p>El Gobierno de España, las 17 comunidades, Ceuta y Melilla, las capitales de provincia y cada uno de los ayuntamientos.</p>
      </header>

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
          . Mira también los <Link href="/pactos">pactos</Link> y las <Link href="/leyes">próximas votaciones</Link>.
        </p>
      </section>

      <section className="bloque" aria-labelledby="t-ccaa">
        <h2 id="t-ccaa">Comunidades y ciudades autónomas</h2>
        <BarraReparto
          etiqueta="Presidencias autonómicas por partido"
          partes={[...porFamiliaCcaa.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ nombre: familia(id).nombre, valor: n, color: familia(id).color }))}
        />
        <div className="tabla-scroll">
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
          <p>
            Los datos de los ayuntamientos se descargan cada noche del Ministerio de Política Territorial y aparecerán aquí tras la primera
            importación.
          </p>
        )}
      </section>
    </div>
  );
}
