import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { SinDatos } from "@/components/Graficos";
import { votacionesCongreso } from "@/lib/datos";
import { familiaDeGrupo, nombreGrupo } from "@/lib/familias";
import { PREGUNTAS_TEST } from "@/lib/data/test";
import { Test, type PreguntaTest } from "./Test";

export const metadata: Metadata = {
  title: "Test: ¿con qué grupo del Congreso coincides?",
  description: "Vota tú las mismas leyes que el Congreso y descubre con qué grupo parlamentario coincides más. Con votaciones reales.",
};

const ORDEN = ["GP", "GS", "GVOX", "GSUMAR", "GR", "GJxCAT", "GEH Bildu", "GV (EAJ-PNV)"];

export default function PaginaTest() {
  const datos = votacionesCongreso();
  const porId = new Map((datos?.votaciones ?? []).map((v) => [v.id, v]));
  const preguntas: PreguntaTest[] = [];
  for (const p of PREGUNTAS_TEST) {
    const v = porId.get(p.id);
    if (!v?.grupos) continue;
    const grupos: PreguntaTest["grupos"] = {};
    for (const [g, c] of Object.entries(v.grupos)) {
      if (!ORDEN.includes(g)) continue;
      grupos[g] = c.S > Math.max(c.N, c.A) ? "S" : c.N > c.A ? "N" : "A";
    }
    preguntas.push({ ...p, fecha: v.fecha, aprobada: v.aprobada, grupos });
  }
  const grupos = ORDEN.map((codigo) => ({ codigo, nombre: nombreGrupo(codigo), color: familiaDeGrupo(codigo).color }));

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>¿Con qué grupo del Congreso coincides?</h1>
        <p>
          {preguntas.length} votaciones reales del Pleno. Vota tú y compara con lo que votó la mayoría de cada grupo. El grupo
          Mixto no aparece porque sus diputados votan cada uno por su cuenta. Cómo se calcula: mismo voto suma un punto,
          abstención frente a voto suma medio. Todo está en las <Link href="/votaciones">votaciones</Link>.
        </p>
      </header>
      <div className="dos-columnas">
        <div>{preguntas.length ? <Test preguntas={preguntas} grupos={grupos} /> : <SinDatos que="votaciones" />}</div>
        <aside>
          <div className="panel">
            <h2>Cómo funciona</h2>
            <ul>
              <li>Cada pregunta es una votación real del Pleno, con su título oficial resumido.</li>
              <li>La posición de cada grupo es lo que votó la mayoría de sus diputados.</li>
              <li>Puedes saltarte las que no tengas claras: no cuentan.</li>
              <li>No guardamos tus respuestas. Todo se calcula en tu navegador.</li>
            </ul>
          </div>
          <div className="panel">
            <h2>Las {preguntas.length} votaciones</h2>
            <ol className="lista-test">
              {preguntas.map((p) => (
                <li key={p.id}>
                  <Link href={`/votaciones/${p.id}`}>{p.pregunta}</Link>
                  <span>{p.aprobada ? "Aprobada" : "Rechazada"}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="panel">
            <h2>Compara también</h2>
            <ul>
              <li><Link href="/programas">Qué te da o te quita cada programa</Link></li>
              <li><Link href="/partidos">Ficha de cada partido</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
