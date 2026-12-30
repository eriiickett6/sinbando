import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { JsonLd, migas } from "@/components/JsonLd";
import { Preguntas } from "@/components/Preguntas";
import { anualSinCargo, BASE, complemento, COMPLEMENTOS, euros, eurosRedondos, FUENTES_SUELDO, GASTOS_MADRID, GASTOS_RESTO, sueldoMensual, type ClaveCargo } from "@/lib/sueldos";

export const metadata: Metadata = {
  title: "Cuánto cobra un diputado en 2026: sueldo, gastos y complementos",
  description: `Sueldo base de ${euros(BASE)} al mes, más gastos y complementos por cargo. Tabla completa de lo que cobra cada puesto del Congreso.`,
};

const PREGUNTAS = [
  { p: "¿Cuánto cobra un diputado en España?", r: `En 2026, ${euros(sueldoMensual("Madrid").total)} brutos al mes si fue elegido por Madrid y ${euros(sueldoMensual("").total)} si fue elegido por otra provincia, sin contar complementos por cargo.` },
  { p: "¿Quién es el diputado que más cobra?", r: `Quien preside el Congreso: ${euros(sueldoMensual("Madrid", "presidencia").total)} al mes si fue elegido por Madrid, contando los gastos. Hoy es Cayetana Álvarez de Toledo.` },
  { p: "¿Los diputados pagan IRPF?", r: "Sí por la asignación constitucional. La indemnización por gastos está exenta." },
  { p: "¿Puede un diputado cobrar también como alcalde o ministro?", r: "No puede cobrar dos sueldos públicos a la vez. Lo dice el artículo 158 de la ley electoral. Sí puede cobrar las indemnizaciones que le correspondan." },
  { p: "¿Cuánto cobra Pedro Sánchez como diputado?", r: "Nada: salió elegido por Madrid el 29 de noviembre, pero renunció al escaño. Lo ocupa Vicente Montávez." },
];

export default function SueldoDiputados() {
  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/">Portada</Link></li><li><Link href="/congreso">Diputados</Link></li></ol></nav>
      <header className="pagina-cabeza">
        <h1>Cuánto cobra un diputado en 2026</h1>
        <p>Todos tienen el mismo sueldo base. Cambia lo que se suma: de dónde vienen y qué cargo tienen. <Link href="/congreso">Mira los 350, uno a uno</Link>, o <Link href="/sueldos">compara con el Gobierno y el Senado</Link>.</p>
      </header>
      <section className="bloque" aria-labelledby="t-base">
        <h2 id="t-base">Lo que cobran todos</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Al mes</th><th scope="col">Elegido por Madrid</th><th scope="col">Por otra provincia</th></tr></thead>
            <tbody>
              <tr><th scope="row">Asignación constitucional</th><td>{euros(BASE)}</td><td>{euros(BASE)}</td></tr>
              <tr><th scope="row">Indemnización por gastos, sin IRPF</th><td>{euros(GASTOS_MADRID)}</td><td>{euros(GASTOS_RESTO)}</td></tr>
              <tr><th scope="row">Total</th><td><b>{euros(sueldoMensual("Madrid").total)}</b></td><td><b>{euros(sueldoMensual("").total)}</b></td></tr>
              <tr><th scope="row">Al año, aproximado</th><td>{eurosRedondos(anualSinCargo("Madrid"))}</td><td>{eurosRedondos(anualSinCargo(""))}</td></tr>
            </tbody>
          </table>
        </div>
        <p>La cifra anual cuenta la asignación en 14 pagas y los gastos en 12, como hace Artículo 14. El Congreso solo publica la cantidad mensual.</p>
      </section>
      <Anuncio hueco="horizontal" />
      <section className="bloque" aria-labelledby="t-cargos">
        <h2 id="t-cargos">Lo que suma cada cargo</h2>
        <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Cargo</th><th scope="col">Complemento al mes</th><th scope="col">Total, si viene de Madrid</th><th scope="col">Total, si viene de otra provincia</th></tr></thead>
            <tbody>
              {(Object.keys(COMPLEMENTOS) as ClaveCargo[]).map((c) => (
                <tr key={c}><th scope="row">{COMPLEMENTOS[c].nombre}</th><td>{euros(complemento(c))}</td><td>{euros(sueldoMensual("Madrid", c).total)}</td><td>{euros(sueldoMensual("", c).total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>El total incluye el sueldo base y los gastos.</p>
      </section>
      <section className="bloque" aria-labelledby="t-extra">
        <h2 id="t-extra">Lo que no es sueldo</h2>
        <ul>
          <li>El Congreso paga directamente los billetes de avión, tren, autobús o barco.</li>
          <li>Si usan su coche en un viaje justificado: 0,26 € por kilómetro y los peajes.</li>
          <li>Taxi en Madrid para quien no tiene coche oficial: hasta 3.000 € al año.</li>
          <li>Dietas en viajes oficiales autorizados por la Mesa: 120 € al día en España y 150 € en el extranjero.</li>
          <li>Un móvil y una tableta para trabajar.</li>
        </ul>
      </section>
      <Preguntas lista={PREGUNTAS} />
      <section className="bloque" aria-labelledby="t-fuentes">
        <h2 id="t-fuentes">Fuentes</h2>
        <ul>{FUENTES_SUELDO.map((f) => <li key={f.url}><a href={f.url} rel="noopener">{f.titulo}</a></li>)}<li><a href="https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672" rel="noopener">Ley Orgánica del Régimen Electoral General (BOE)</a></li></ul>
      </section>
      <JsonLd datos={migas([["Portada", "/"], ["Diputados", "/congreso"], ["Cuánto cobra un diputado", "/sueldo-diputados"]])} />
    </div>
  );
}
