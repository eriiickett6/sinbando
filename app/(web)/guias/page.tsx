import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, migas } from "@/components/JsonLd";
import { GLOSARIO } from "@/lib/data/glosario";

export const metadata: Metadata = {
  title: "Guías para entender la política",
  description: "Cómo se elige al presidente, qué es una moción de censura, cómo funciona un juicio y qué significa cada palabra. Con 3D, vídeos y herramientas.",
};

const GRUPOS = [
  { t: "Herramientas", g: [
    { h: "/pactometro", t: "Pactómetro en 3D", d: "Elige qué vota cada partido y mira si sale presidente." },
    { h: "/test", t: "¿Con qué grupo coincides?", d: "Vota 15 votaciones reales del Congreso y compara." },
    { h: "/programas", t: "Qué te da y qué te quita cada partido", d: "Compara programas según tu situación: autónomo, alquiler, familia numerosa." },
    { h: "/municipios", t: "Busca tu ayuntamiento", d: "Los 8.132 municipios, con sus contratos cuando los hay." },
  ] },
  { t: "Paso a paso", g: [
    { h: "/como-se-elige-presidente", t: "Cómo se elige al presidente", d: "Seis pasos dentro de un Congreso en 3D." },
    { h: "/mocion-de-censura", t: "Cómo funciona una moción de censura", d: "Firmas, plazos, votos y las seis que ha habido." },
    { h: "/sueldo-diputados", t: "Cuánto cobra un diputado", d: "El sueldo base, los gastos y lo que suma cada cargo." },
    { h: "/como-funciona", t: "Cómo funciona la justicia", d: "De la investigación a la sentencia firme." },
    { h: "/diccionario", t: "Diccionario", d: `${GLOSARIO.length} palabras de política y tribunales, sin jerga.` },
  ] },
];

export default function Guias() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Guías</h1>
        <p>Para entender lo que sale en las noticias, tocarlo y comprobarlo.</p>
      </header>
      {GRUPOS.map((g, i) => (
        <section key={g.t} className="bloque" aria-labelledby={`g-${i}`}>
          <h2 id={`g-${i}`}>{g.t}</h2>
          <ul className="lista-guias">
            {g.g.map((x) => (
              <li key={x.h}><Link href={x.h}>{x.t}</Link><p>{x.d}</p></li>
            ))}
          </ul>
        </section>
      ))}
      <JsonLd datos={migas([["Portada", "/"], ["Guías", "/guias"]])} />
    </div>
  );
}
