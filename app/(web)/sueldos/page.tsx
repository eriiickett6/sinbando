import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { TarjetaCargo } from "@/components/Diputado";
import { JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { FUENTES_GOBIERNO, GOBIERNO, mesGobierno, SUELDO_GOBIERNO } from "@/lib/data/gobierno-central";
import { normaliza } from "@/lib/diputados";
import { anualSinCargo, COMPLEMENTOS_SENADO, euros, eurosRedondos, FUENTES_SENADO, FUENTES_SUELDO, sueldoMensual, sueldoSenado, type ClaveCargo } from "@/lib/sueldos";

export const metadata: Metadata = {
  title: "Cuánto cobran los políticos en 2026: Gobierno, Congreso y Senado",
  description: `El presidente del Gobierno cobra ${euros(SUELDO_GOBIERNO.presidente)} al año y un ministro, ${euros(SUELDO_GOBIERNO.ministro)}. Compáralo con diputados y senadores, uno a uno y con fuentes.`,
};

// Total anual bruto, para poder comparar. Los complementos del Congreso no se anualizan: la Cámara no publica en cuántas pagas se cobran.
const COMPARA = [
  { q: "Presidencia del Senado, de Madrid", mes: sueldoSenado(true, "presidencia").total, ano: sueldoSenado(true, "presidencia").total * 14 },
  { q: "Presidencia del Gobierno", mes: mesGobierno("presidente"), ano: SUELDO_GOBIERNO.presidente },
  { q: "Vicepresidencia del Gobierno", mes: mesGobierno("vicepresidente"), ano: SUELDO_GOBIERNO.vicepresidente },
  { q: "Ministerio", mes: mesGobierno("ministro"), ano: SUELDO_GOBIERNO.ministro },
  { q: "Senador sin cargo, de fuera de Madrid", mes: sueldoSenado(false).total, ano: sueldoSenado(false).total * 14 },
  { q: "Diputado sin cargo, de fuera de Madrid", mes: sueldoMensual("").total, ano: anualSinCargo("") },
  { q: "Senador sin cargo, de Madrid", mes: sueldoSenado(true).total, ano: sueldoSenado(true).total * 14 },
  { q: "Diputado sin cargo, de Madrid", mes: sueldoMensual("Madrid").total, ano: anualSinCargo("Madrid") },
].sort((a, b) => b.ano - a.ano);
const MAX = COMPARA[0].ano;

const PREGUNTAS = [
  { p: "¿Cuánto cobra el presidente del Gobierno?", r: `${euros(SUELDO_GOBIERNO.presidente)} brutos al año en 2026, en doce pagas de ${euros(mesGobierno("presidente"))}.` },
  { p: "¿Cuánto cobra un ministro?", r: `${euros(SUELDO_GOBIERNO.ministro)} brutos al año en 2026, en doce pagas de ${euros(mesGobierno("ministro"))}, sin contar antigüedad.` },
  { p: "¿Cuánto cobra un senador?", r: `${euros(sueldoSenado(true).total)} al mes si representa a Madrid y ${euros(sueldoSenado(false).total)} si viene de otro sitio, en 14 pagas y sin contar cargos.` },
  { p: "¿Quién cobra más, un diputado o un senador?", r: "Un senador. La asignación del Senado es algo mayor y la indemnización por gastos se cobra en 14 pagas." },
  { p: "¿Un ministro que también es diputado cobra dos sueldos?", r: "No. Cobra el del Gobierno. Sí puede cobrar la indemnización por gastos de su Cámara, y puede renunciar a ella." },
];

export default function Sueldos() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Cuánto cobran los políticos</h1>
        <p>El Gobierno, el Congreso y el Senado, con las cifras de 2026. Entra en cada persona para ver su desglose.</p>
      </header>
      <section className="bloque" aria-labelledby="t-comp">
        <h2 id="t-comp">Quién cobra más al año</h2>
        <ol className="compara-sueldos">
          {COMPARA.map((c) => (
            <li key={c.q}>
              <span>{c.q}</span><b>{eurosRedondos(c.ano)}</b>
              <svg viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="4" fill="#e3e7ec" /><rect width={(c.ano / MAX) * 100} height="4" fill="#1f56b3" /></svg>
              <small>{euros(c.mes)} cada paga</small>
            </li>
          ))}
        </ol>
        <p>En diputados y senadores se incluye la indemnización por gastos, que no paga IRPF. Falta la Presidencia del Congreso, que suma {euros(sueldoMensual("Madrid", "presidencia").total)} al mes para quien viene de Madrid, porque la Cámara no publica en cuántas pagas se cobran los complementos.</p>
        <ul className="lista-guias">
          <li><Link href="/congreso">Los 350 diputados</Link><p>Sueldo, cargo y ficha de cada uno.</p></li>
          <li><Link href="/senado">Los senadores</Link><p>Los elegidos y los que designan las comunidades.</p></li>
          <li><Link href="/sueldo-diputados">Cuánto suma cada cargo del Congreso</Link><p>Mesa, portavoces y comisiones.</p></li>
        </ul>
      </section>
      <Anuncio hueco="horizontal" />
      <section className="bloque" aria-labelledby="t-gob">
        <h2 id="t-gob">El Gobierno en funciones</h2>
        <p>Siguen en el cargo hasta que haya nuevo Gobierno. Si alguno tiene escaño, aquí ves solo su sueldo del Gobierno; en su ficha se suman los gastos de la Cámara.</p>
        <ul className="rejilla-diputados">
          {GOBIERNO.map((g) => (
            <TarjetaCargo key={g.nombre} d={{ slug: g.diputado ?? g.senador ?? normaliza(g.nombre).replace(/ /g, "-"), nombre: g.nombre, partido: g.partido }} href={g.diputado ? `/congreso/${g.diputado}` : g.senador ? `/senado/${g.senador}` : undefined} importe={mesGobierno(g.rango)} detalle={g.cargo} />
          ))}
        </ul>
      </section>
      <section className="bloque" aria-labelledby="t-sen">
        <h2 id="t-sen">Lo que suma cada cargo en el Senado</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Cargo</th><th scope="col">Total al mes, de Madrid</th><th scope="col">Total al mes, de fuera</th></tr></thead>
            <tbody>
              {(Object.keys(COMPLEMENTOS_SENADO) as ClaveCargo[]).map((c) => (
                <tr key={c}><th scope="row">{COMPLEMENTOS_SENADO[c].nombre}</th><td>{euros(sueldoSenado(true, c).total)}</td><td>{euros(sueldoSenado(false, c).total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>En 14 pagas, con la asignación y los gastos incluidos.</p>
      </section>
      <Preguntas lista={PREGUNTAS} />
      <section className="bloque" aria-labelledby="t-fuentes">
        <h2 id="t-fuentes">Fuentes</h2>
        <ul>{[...FUENTES_GOBIERNO, ...FUENTES_SENADO, ...FUENTES_SUELDO].map((f) => <li key={f.url}><a href={f.url} rel="noopener">{f.titulo}</a></li>)}</ul>
      </section>
      <JsonLd datos={migas([["Portada", "/"], ["Cuánto cobran los políticos", "/sueldos"]])} />
    </div>
  );
}
