import type { ContratoMunicipal } from "@/lib/datos";
import { eurosCortos, fechaLarga, numero } from "@/lib/formato";

const deDel = (s: string) => (s.startsWith("el ") ? `del ${s.slice(3)}` : `de ${s}`);

const PLACSP = "https://contrataciondelestado.es";

/** Lo que licita un ayuntamiento (o un distrito): obras, servicios y suministros, con su importe. */
export function ContratosMunicipio({ contratos, nombre, actualizado }: { contratos: ContratoMunicipal[] | undefined; nombre: string; actualizado?: string }) {
  if (!contratos?.length) {
    return (
      <section className="bloque" aria-labelledby="t-contratos">
        <h2 id="t-contratos">Proyectos y contratos</h2>
        <p>
          Aquí salen las obras, servicios y compras que licita {nombre}, con lo que cuesta cada uno y quién se lo lleva. Se cargan cada noche
          de la{" "}
          <a href={PLACSP} rel="noopener" target="_blank">Plataforma de Contratación del Sector Público</a>
          {actualizado ? `; en el último año no aparece ninguna licitación ${deDel(nombre)} allí. Algunos ayuntamientos publican en la plataforma de su comunidad.` : "; aparecerán tras la próxima importación."}
        </p>
      </section>
    );
  }
  const porTipo = new Map<string, { n: number; euros: number }>();
  for (const c of contratos) {
    const t = c.tipo ?? "Otros";
    const v = porTipo.get(t) ?? { n: 0, euros: 0 };
    v.n++;
    v.euros += c.importeAdjudicado ?? c.importe ?? 0;
    porTipo.set(t, v);
  }
  const total = [...porTipo.values()].reduce((s, v) => s + v.euros, 0);
  const tipos = [...porTipo.entries()].sort((a, b) => b[1].euros - a[1].euros);
  return (
    <section className="bloque" aria-labelledby="t-contratos">
      <h2 id="t-contratos">Proyectos y contratos</h2>
      <p>
        {contratos.length === 1 ? "La licitación más reciente" : `Las ${numero(contratos.length)} licitaciones más recientes`} {deDel(nombre)} en la
        Plataforma de Contratación, por {eurosCortos(total)} sin IVA. Si ya está adjudicado, se cuenta el precio final.
      </p>
      <ul className="cifras-partidos">
        {tipos.map(([t, v]) => (
          <li key={t}>
            <strong>{t}</strong>
            <span className="cifra-grande">{eurosCortos(v.euros)}</span>
            <span className="cifra-detalle">{v.n} {v.n === 1 ? "contrato" : "contratos"}</span>
          </li>
        ))}
      </ul>
      <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Proyecto</th>
              <th scope="col">Importe</th>
              <th scope="col">Estado</th>
              <th scope="col">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {contratos.slice(0, 25).map((c) => (
              <tr key={c.id}>
                <th scope="row">
                  {c.enlace ? <a href={c.enlace} rel="noopener nofollow" target="_blank">{c.titulo}</a> : c.titulo}
                  <span className="contrato-organo">{c.tipo ? `${c.tipo} · ` : ""}{c.organo}</span>
                </th>
                <td>{c.importeAdjudicado ?? c.importe ? eurosCortos((c.importeAdjudicado ?? c.importe) as number) : "—"}</td>
                <td>
                  {c.estado}
                  {c.adjudicatario && <span className="contrato-organo">{c.adjudicatario}</span>}
                </td>
                <td>{fechaLarga(c.actualizado)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="nota">
        Fuente: <a href={PLACSP} rel="noopener" target="_blank">Plataforma de Contratación del Sector Público</a>
        {actualizado ? `, descargado el ${fechaLarga(actualizado.slice(0, 10))}` : ""}. Importes sin IVA. Los contratos menores (de menos de 40.000 € en obras y 15.000 € en el resto) no se incluyen.
      </p>
    </section>
  );
}
