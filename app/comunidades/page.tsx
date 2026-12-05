import type { Metadata } from "next";
import { GraficoDeuda } from "@/components/GraficoDeuda";
import { DEUDA_CCAA, DEUDA_FUENTE, DEUDA_TOTAL } from "@/lib/data/deuda";
import { numero } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Deuda de las comunidades autónomas",
  description: "Cuánto deben las comunidades autónomas sobre su PIB, con datos del Banco de España.",
};

export default function Comunidades() {
  const filas = [...DEUDA_CCAA].sort((a, b) => b.pctPib - a.pctPib);
  const cumplen = filas.filter((f) => f.pctPib <= DEUDA_TOTAL.limiteLegalPct).length;

  return (
    <div className="contenedor">
      <h1>Lo que deben las comunidades</h1>
      <p className="lectura">
        La Ley de Estabilidad Presupuestaria fija que la deuda de una comunidad no debe pasar del{" "}
        {DEUDA_TOTAL.limiteLegalPct} % de su PIB. Estos son los datos del Banco de España del {DEUDA_FUENTE.periodo}.
      </p>

      <dl className="cifras">
        <div>
          <dt>Deuda de todas las comunidades</dt>
          <dd className="cifra">{numero(DEUDA_TOTAL.ccaaMillones)} M€</dd>
        </div>
        <div>
          <dt>Sobre el PIB de España</dt>
          <dd className="cifra">{numero(DEUDA_TOTAL.ccaaPctPib, 1)} %</dd>
        </div>
        <div>
          <dt>Deuda de todas las administraciones, septiembre de 2026</dt>
          <dd className="cifra">{numero(DEUDA_TOTAL.aappPctPib, 1)} % del PIB</dd>
        </div>
      </dl>

      <section className="bloque" aria-labelledby="t-grafico">
        <h2 id="t-grafico">
          {cumplen} de {filas.length} comunidades con dato publicado cumplen el límite
        </h2>
        <GraficoDeuda />
        <p className="aviso">
          Fuente: <a href={DEUDA_FUENTE.url} rel="noopener noreferrer">{DEUDA_FUENTE.titulo}</a>. La nota de prensa solo
          publica el porcentaje de estas nueve comunidades. Las demás se añadirán desde las series trimestrales del
          Banco de España.
        </p>
      </section>
    </div>
  );
}
