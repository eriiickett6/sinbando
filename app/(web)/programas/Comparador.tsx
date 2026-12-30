"use client";

import Link from "next/link";
import { Insignia } from "@/components/Insignia";
import { useMemo, useState } from "react";
import { ETIQUETAS_UE, type Efecto, type Medida, type Perfil } from "@/lib/data/programas";

type Partido = { id: string; nombre: string; escanos: number; clave: string; slug?: string; nota?: string };
type Fuente = { titulo: string; url: string };

const ETIQUETA: Record<Efecto, string> = { da: "Te da", quita: "Te quita" };

export function Comparador({
  perfiles,
  partidos,
  medidas,
  fuentes,
}: {
  perfiles: { id: Perfil; texto: string }[];
  partidos: Partido[];
  medidas: Medida[];
  fuentes: Record<string, Fuente>;
}) {
  const [elegidos, setElegidos] = useState<Perfil[]>([]);
  const [verTodo, setVerTodo] = useState(false);
  const [soloUE, setSoloUE] = useState(false);

  const alternar = (p: Perfil) => setElegidos((e) => (e.includes(p) ? e.filter((x) => x !== p) : [...e, p]));

  // Para cada medida, el efecto más relevante para los perfiles elegidos ("quita" pesa más que "da").
  const efectoPara = (m: Medida): Efecto | undefined => {
    const e = elegidos.map((p) => m.efectos[p]).filter(Boolean) as Efecto[];
    if (e.includes("quita")) return "quita";
    if (e.includes("da")) return "da";
    return undefined;
  };

  const porPartido = useMemo(
    () =>
      partidos.map((p) => {
        const suyas = medidas.filter((m) => m.partido === p.id && (!soloUE || m.ue));
        const relevantes = elegidos.length === 0 ? suyas : suyas.filter((m) => efectoPara(m));
        return {
          ...p,
          da: relevantes.filter((m) => elegidos.length > 0 && efectoPara(m) === "da"),
          quita: relevantes.filter((m) => elegidos.length > 0 && efectoPara(m) === "quita"),
          todas: suyas,
          relevantes,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [elegidos, partidos, medidas, soloUE],
  );

  const Item = ({ m, efecto }: { m: Medida; efecto?: Efecto }) => (
    <li className="medida" data-efecto={efecto}>
      {efecto && <span className="medida-efecto">{ETIQUETA[efecto]}</span>}
      <span className="medida-tema">{m.tema}</span>
      <p>{m.texto}</p>
      {m.ue && (
        <details className="nota-ue" data-tipo={m.ue.tipo}>
          <summary>
            <span className="sello-ue">UE</span> {ETIQUETAS_UE[m.ue.tipo]}
          </summary>
          <p>{m.ue.texto}</p>
          <a href={m.ue.fuente.url} target="_blank" rel="noopener nofollow" className="fuente-mini">
            {m.ue.fuente.titulo}
          </a>
        </details>
      )}
      <a href={fuentes[m.fuente].url} target="_blank" rel="noopener nofollow" className="fuente-mini">
        {fuentes[m.fuente].titulo}{m.ref && `, ${m.ref}`}
      </a>
    </li>
  );

  return (
    <div className="comparador">
      <fieldset className="perfiles">
        <legend>¿Cuál es tu situación? Elige una o varias</legend>
        <div className="perfiles-chips">
          {perfiles.map((p) => (
            <label key={p.id} className="chip-perfil">
              <input type="checkbox" checked={elegidos.includes(p.id)} onChange={() => alternar(p.id)} />
              <span>{p.texto}</span>
            </label>
          ))}
        </div>
        <label className="chip-perfil chip-ue">
          <input type="checkbox" checked={soloUE} onChange={() => setSoloUE((v) => !v)} />
          <span>Solo lo que tiene que ver con la UE</span>
        </label>{" "}
        {elegidos.length > 0 && (
          <button type="button" className="enlace-boton" onClick={() => setElegidos([])}>
            Quitar filtros
          </button>
        )}
      </fieldset>

      <div className="programas-partidos" aria-live="polite">
        {porPartido.map((p) => (
          <article key={p.id} className="programa-partido" data-partido={p.clave}>
            <header>
              <h2>
                <Insignia clave={p.clave} siglas={p.id === "Frente Amplio" ? "FA" : p.id === "Adelante Andalucía" ? "AA" : p.id} />{" "}
                {p.slug ? <Link href={`/partidos/${p.slug}`}>{p.nombre}</Link> : p.nombre}
              </h2>
              <p className="nota">
                {p.escanos} diputados{p.nota ? `. ${p.nota}` : ""}
              </p>
            </header>
            {p.todas.length === 0 ? (
              <p className="nota">Ninguna de sus medidas resumidas tiene relación directa con normas europeas.</p>
            ) : elegidos.length === 0 ? (
              <ul className="lista-medidas">
                {(verTodo || soloUE ? p.todas : p.todas.slice(0, 4)).map((m, i) => (
                  <Item key={i} m={m} />
                ))}
              </ul>
            ) : p.relevantes.length === 0 ? (
              <p className="nota">Los resúmenes de su programa no recogen medidas concretas para tu situación.</p>
            ) : (
              <>
                {p.da.length > 0 && (
                  <ul className="lista-medidas">
                    {p.da.map((m, i) => (
                      <Item key={i} m={m} efecto="da" />
                    ))}
                  </ul>
                )}
                {p.quita.length > 0 && (
                  <ul className="lista-medidas">
                    {p.quita.map((m, i) => (
                      <Item key={i} m={m} efecto="quita" />
                    ))}
                  </ul>
                )}
              </>
            )}
          </article>
        ))}
      </div>
      {elegidos.length === 0 && (
        <button type="button" className="boton" onClick={() => setVerTodo((v) => !v)}>
          {verTodo ? "Ver solo lo principal" : "Ver todas las medidas de cada partido"}
        </button>
      )}
    </div>
  );
}
