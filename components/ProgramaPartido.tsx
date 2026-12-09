import Link from "next/link";
import { FUENTES, MEDIDAS, PARTIDOS_PROGRAMA } from "@/lib/data/programas";

// Resumen del programa del 29-N en la página de cada partido.
export function ProgramaPartido({ slug }: { slug: string }) {
  const partido = PARTIDOS_PROGRAMA.find((p) => p.slug === slug);
  if (!partido) return null;
  const medidas = MEDIDAS.filter((m) => m.partido === partido.id);
  if (medidas.length === 0) return null;
  const temas = [...new Set(medidas.map((m) => m.tema))];
  return (
    <section className="bloque" aria-labelledby="t-programa">
      <h2 id="t-programa">Qué promete en su programa</h2>
      <p className="nota">
        Elecciones del 29 de noviembre de 2026. {partido.nota ?? ""} Resumen de lo principal, con la fuente de cada medida.{" "}
        <Link href="/programas">Compáralo con el resto según tu situación</Link>.
      </p>
      {temas.map((t) => (
        <div key={t}>
          <h3>{t}</h3>
          <ul className="lista-medidas">
            {medidas
              .filter((m) => m.tema === t)
              .map((m, i) => (
                <li key={i} className="medida">
                  <p>{m.texto}</p>
                  <a href={FUENTES[m.fuente].url} target="_blank" rel="noopener nofollow" className="fuente-mini">
                    {FUENTES[m.fuente].titulo}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
