import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import { Contador } from "@/components/Contador";
import { GraficoDeuda } from "@/components/GraficoDeuda";
import { DEUDA_CCAA, DEUDA_FUENTE, DEUDA_TOTAL } from "@/lib/data/deuda";

export const metadata: Metadata = {
  title: "Deuda de las comunidades autónomas: lista y porcentaje",
  description: "Qué comunidades autónomas deben más dinero en relación con su economía, con los datos del Banco de España.",
};

export default function Comunidades() {
  const filas = [...DEUDA_CCAA].sort((a, b) => b.pctPib - a.pctPib);
  const cumplen = filas.filter((f) => f.pctPib <= DEUDA_TOTAL.limiteLegalPct).length;

  return (
    <>
      <div className="contenedor pagina">
        <header className="pagina-cabeza">
          <h1>Deuda de las comunidades autónomas</h1>
          <p>
            La Ley de Estabilidad Presupuestaria fija que la deuda de una comunidad no debe pasar del{" "}
            {DEUDA_TOTAL.limiteLegalPct} % de su PIB. Datos del Banco de España del {DEUDA_FUENTE.periodo}.
          </p>
        </header>
      </div>
      <section className="cifras-banda" aria-label="Cifras de deuda">
        <div className="contenedor">
          <dl>
            <div>
              <dt>millones de euros deben las comunidades</dt>
              <dd><Contador valor={DEUDA_TOTAL.ccaaMillones} /></dd>
            </div>
            <div>
              <dt>% del PIB de España</dt>
              <dd><Contador valor={DEUDA_TOTAL.ccaaPctPib} decimales={1} /></dd>
            </div>
            <div>
              <dt>% del PIB, deuda de todas las administraciones (septiembre de 2026)</dt>
              <dd><Contador valor={DEUDA_TOTAL.aappPctPib} decimales={1} /></dd>
            </div>
            <div>
              <dt>de {filas.length} comunidades con dato cumplen el límite</dt>
              <dd><Contador valor={cumplen} /></dd>
            </div>
          </dl>
        </div>
      </section>
      <Anuncio hueco="horizontal" />
      <section className="seccion seccion-noche" aria-labelledby="t-grafico">
        <div className="contenedor">
          <h2 id="t-grafico">Deuda sobre el PIB de cada comunidad</h2>
          <GraficoDeuda />
          <p className="aviso">
            Fuente: <a href={DEUDA_FUENTE.url} rel="noopener noreferrer">{DEUDA_FUENTE.titulo}</a>. La nota de prensa solo
            publica el porcentaje de estas nueve comunidades; las demás se añadirán desde las series trimestrales del
            Banco de España.
          </p>
        </div>
      </section>
    </>
  );
}
