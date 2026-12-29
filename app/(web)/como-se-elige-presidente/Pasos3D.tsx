"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Escena3D } from "@/components/Escena3D";
import type { Estado3D, Grupo3D } from "@/lib/escena3d/congreso3d";

interface Paso {
  titulo: string;
  dato: string;
  texto: string;
  aviso?: string;
}

export const PASOS: Paso[] = [
  { titulo: "Votas en tu provincia", dato: "52 circunscripciones", texto: "En las generales eliges diputados y senadores, no presidente. Cada provincia es una circunscripción, y también Ceuta y Melilla." },
  { titulo: "Salen 350 diputados", dato: "350 escaños", texto: "Los escaños se reparten provincia a provincia. Así quedó el Congreso el 29 de noviembre de 2026, ya con el voto exterior." },
  { titulo: "El rey consulta y propone", dato: "28 y 29 de diciembre", texto: "El rey recibe a los partidos con escaño y propone un candidato a través de la presidenta del Congreso. El 29 de diciembre propuso a Feijóo. Propone, pero no decide." },
  { titulo: "Primera votación", dato: "176 síes", texto: "Será el 13 de enero. El candidato expone su programa y pide la confianza. Para ganar a la primera necesita mayoría absoluta: más de la mitad de los 350.", aviso: "Los síes de la imagen están repartidos al azar, solo como ejemplo." },
  { titulo: "Segunda votación", dato: "48 horas después", texto: "Si no llega a 176, se vota otra vez a las 48 horas. Ahora basta la mayoría simple: más síes que noes. Las abstenciones no suman a ningún lado.", aviso: "Ejemplo inventado: 170 síes, 165 noes y 15 abstenciones. Saldría elegido." },
  { titulo: "Si nadie lo consigue", dato: "2 meses", texto: "El rey puede proponer otros candidatos. Si pasan dos meses desde la primera votación y nadie gana, las Cortes se disuelven y hay elecciones." },
];

export function Pasos3D({ grupos, children }: { grupos: Grupo3D[]; children: ReactNode }) {
  const [n, setN] = useState(0);
  const estado = useMemo<Estado3D>(() => {
    const puesto = (i: number) => (i * 257 + 91) % 350; // reparto de ejemplo, mezclado por toda la sala
    switch (n) {
      case 0: return { escena: "mapa", vista: "mapa" };
      case 1: return { escena: "hemiciclo", vista: "sala" };
      case 2: return { escena: "hemiciclo", vista: "tribuna", candidato: true };
      case 3: return { escena: "hemiciclo", vista: "votacion", candidato: true, votos: (i) => (puesto(i) < 176 ? "si" : undefined) };
      case 4: return { escena: "hemiciclo", vista: "sala", candidato: true, votos: (i) => (puesto(i) < 170 ? "si" : puesto(i) < 335 ? "no" : "abs") };
      default: return { escena: "hemiciclo", vista: "cenital", ocupado: () => false };
    }
  }, [n]);
  const p = PASOS[n];
  return (
    <section className="pasos3d" aria-label="Cómo se elige al presidente, paso a paso">
      <Escena3D grupos={grupos} estado={estado} etiqueta={`Escena 3D: ${p.titulo}. ${p.dato}.`}>{children}</Escena3D>
      <div className="pasos3d-texto">
        <div aria-live="polite">
          <p className="pasos3d-cuenta">Paso {n + 1} de {PASOS.length}</p>
          <h2>{p.titulo}</h2>
          <p className="pasos3d-dato">{p.dato}</p>
          <p>{p.texto}</p>
          {p.aviso && <p className="pasos3d-aviso">{p.aviso}</p>}
        </div>
        <div className="pasos3d-mandos">
          <button type="button" className="boton boton-claro" onClick={() => setN(n - 1)} disabled={n === 0}>Anterior</button>
          {n < PASOS.length - 1 ? (
            <button type="button" className="boton boton-claro" onClick={() => setN(n + 1)}>Siguiente</button>
          ) : (
            <Link className="boton boton-claro" href="/pactometro">Hacer mi mayoría</Link>
          )}
        </div>
        <ol className="pasos3d-indice">
          {PASOS.map((q, i) => (
            <li key={q.titulo}>
              <button type="button" aria-current={i === n ? "step" : undefined} onClick={() => setN(i)} aria-label={`Paso ${i + 1}: ${q.titulo}`} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
