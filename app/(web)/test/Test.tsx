"use client";

import Link from "next/link";
import { useState } from "react";

type Voto = "S" | "N" | "A";
export type PreguntaTest = {
  id: string;
  pregunta: string;
  que: string;
  fecha: string;
  aprobada: boolean;
  grupos: Record<string, Voto>;
};
export type GrupoTest = { codigo: string; nombre: string; color: string };

const TEXTO: Record<Voto, string> = { S: "A favor", N: "En contra", A: "Abstención" };

// Coincidencia: mismo voto = 1, uno se abstiene y el otro no = 0,5, votos opuestos = 0.
const puntos = (a: Voto, b: Voto) => (a === b ? 1 : a === "A" || b === "A" ? 0.5 : 0);

export function Test({ preguntas, grupos }: { preguntas: PreguntaTest[]; grupos: GrupoTest[] }) {
  const [respuestas, setRespuestas] = useState<Record<string, Voto | "skip">>({});
  const [paso, setPaso] = useState(0);
  const terminado = paso >= preguntas.length;

  const responder = (v: Voto | "skip") => {
    setRespuestas((r) => ({ ...r, [preguntas[paso].id]: v }));
    setPaso((p) => p + 1);
  };

  if (!terminado) {
    const p = preguntas[paso];
    return (
      <section className="test-tarjeta" aria-live="polite">
        <p className="test-progreso">
          Pregunta {paso + 1} de {preguntas.length}
        </p>
        <h2>{p.pregunta}</h2>
        <p className="test-que">{p.que}</p>
        <div className="test-botones">
          <button type="button" onClick={() => responder("S")}>A favor</button>
          <button type="button" onClick={() => responder("N")}>En contra</button>
          <button type="button" onClick={() => responder("A")}>Me abstengo</button>
          <button type="button" className="test-saltar" onClick={() => responder("skip")}>No lo sé, saltar</button>
        </div>
        {paso > 0 && (
          <button type="button" className="test-atras" onClick={() => setPaso((x) => x - 1)}>
            Volver a la anterior
          </button>
        )}
      </section>
    );
  }

  const contestadas = preguntas.filter((p) => respuestas[p.id] && respuestas[p.id] !== "skip");
  const ranking = grupos
    .map((g) => {
      let total = 0;
      let n = 0;
      for (const p of contestadas) {
        const suyo = p.grupos[g.codigo];
        if (!suyo) continue;
        total += puntos(respuestas[p.id] as Voto, suyo);
        n++;
      }
      return { ...g, pct: n ? Math.round((total / n) * 100) : 0, n };
    })
    .filter((g) => g.n > 0)
    .sort((a, b) => b.pct - a.pct);

  return (
    <section className="test-resultado">
      <h2>Tus coincidencias con cada grupo</h2>
      {contestadas.length === 0 ? (
        <p>No has contestado ninguna pregunta.</p>
      ) : (
        <ol className="test-ranking">
          {ranking.map((g) => (
            <li key={g.codigo}>
              <span className="test-nombre">{g.nombre}</span>
              <svg className="test-barra" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                <rect x={0} y={0} width={100} height={8} fill="#e3e7ec" />
                <rect x={0} y={0} width={g.pct} height={8} fill={g.color} />
              </svg>
              <span className="test-pct">{g.pct} %</span>
            </li>
          ))}
        </ol>
      )}
      <p className="test-nota">
        Calculado con {contestadas.length} respuestas. Coincidir no es lo mismo que votar a un partido: aquí solo cuentan estas
        votaciones concretas. No guardamos tus respuestas.
      </p>

      <h3>Qué votó cada grupo</h3>
      <ul className="test-detalle">
        {preguntas.map((p) => {
          const tuyo = respuestas[p.id];
          return (
            <li key={p.id}>
              <Link href={`/votaciones/${p.id}`}>{p.pregunta}</Link>{" "}
              <span>({p.aprobada ? "salió adelante" : "no salió adelante"})</span>
              <p>
                Tú: {tuyo && tuyo !== "skip" ? TEXTO[tuyo] : "sin respuesta"}.{" "}
                {grupos
                  .filter((g) => p.grupos[g.codigo])
                  .map((g) => `${g.nombre}: ${TEXTO[p.grupos[g.codigo]].toLowerCase()}`)
                  .join(". ")}
                .
              </p>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => {
          setRespuestas({});
          setPaso(0);
        }}
      >
        Repetir el test
      </button>
    </section>
  );
}
