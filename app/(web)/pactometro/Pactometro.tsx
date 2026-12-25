"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Escena3D } from "@/components/Escena3D";
import type { Estado3D, Grupo3D, Voto } from "@/lib/escena3d/congreso3d";

const OPCIONES: { v: Voto; t: string }[] = [
  { v: "si", t: "Sí" },
  { v: "abs", t: "Abst." },
  { v: "no", t: "No" },
];

export function Pactometro({ grupos, mayoria, enlace, children }: { grupos: Grupo3D[]; mayoria: number; enlace: string; children: ReactNode }) {
  const [votos, setVotos] = useState<Record<string, Voto>>({});
  const [copiado, setCopiado] = useState(false);

  // La combinación va en la dirección para poder compartirla
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const v: Record<string, Voto> = {};
    for (const [clave, voto] of [["si", "si"], ["abs", "abs"]] as const)
      for (const s of (q.get(clave) ?? "").split(",")) if (grupos.some((g) => g.siglas === s)) v[s] = voto;
    if (Object.keys(v).length) setVotos(v);
  }, [grupos]);

  const consulta = useMemo(() => {
    const q = new URLSearchParams();
    for (const c of ["si", "abs"] as const) {
      const l = grupos.filter((g) => votos[g.siglas] === c).map((g) => g.siglas);
      if (l.length) q.set(c, l.join(","));
    }
    return q.toString();
  }, [votos, grupos]);

  const empezado = consulta !== "";
  const suma = (v: Voto) => grupos.reduce((s, g) => s + ((votos[g.siglas] ?? "no") === v ? g.escanos : 0), 0);
  const si = suma("si"), no = suma("no"), abs = suma("abs");
  const primera = si >= mayoria;
  const segunda = si > no;

  const estado = useMemo<Estado3D>(() => {
    const de: string[] = [];
    for (const g of grupos) for (let i = 0; i < g.escanos; i++) de.push(g.siglas);
    return { escena: "hemiciclo", vista: "sala", votos: empezado ? (i) => votos[de[i]] ?? "no" : undefined };
  }, [votos, grupos, empezado]);

  const poner = (s: string, v: Voto) => {
    setCopiado(false);
    setVotos((a) => ({ ...a, [s]: v }));
  };
  const ordenados = [...grupos].sort((a, b) => b.escanos - a.escanos);

  return (
    <div className="pactometro">
      <div className="pactometro-sala">
        <Escena3D grupos={grupos} estado={estado} etiqueta={`Hemiciclo en 3D con tu votación: ${si} síes, ${no} noes y ${abs} abstenciones.`} onGrupo={(i) => poner(grupos[i].siglas, votos[grupos[i].siglas] === "si" ? "no" : "si")}>
          {children}
        </Escena3D>
        <div className="pactometro-marcador" aria-live="polite">
          <p className="pactometro-numero" data-llega={primera || undefined}>
            <b>{si}</b> síes
          </p>
          <svg viewBox="0 0 350 14" preserveAspectRatio="none" aria-hidden="true">
            <rect width="350" height="14" fill="#25324a" />
            <rect width={si} height="14" fill="#3ddc97" />
            <rect x={si} width={abs} height="14" fill="#c3ccd9" />
            {empezado && <rect x={si + abs} width={no} height="14" fill="#ff6b3d" />}
            <rect x={mayoria - 0.75} width="1.5" height="14" fill="#fff" />
          </svg>
          <p className="pactometro-fallo">
            {!empezado
              ? "Elige quién vota que sí. También puedes tocar a los diputados."
              : primera
                ? `Hay presidente en la primera votación: ${si - mayoria} por encima de la mayoría absoluta.`
                : segunda
                  ? `No llega a ${mayoria} en la primera, pero gana en la segunda: ${si} síes contra ${no} noes.`
                  : `No hay investidura: ${si} síes contra ${no} noes. Para la mayoría absoluta faltan ${mayoria - si}.`}
          </p>
        </div>
      </div>
      <div className="pactometro-lista">
        {ordenados.map((g) => (
          <fieldset key={g.siglas}>
            <legend>
              <svg viewBox="0 0 10 10" aria-hidden="true"><rect width="10" height="10" rx="2" fill={g.color} /></svg>
              {g.siglas} <b>{g.escanos}</b>
            </legend>
            {OPCIONES.map((o) => (
              <label key={o.v} data-voto={o.v}>
                <input type="radio" name={`v-${g.siglas}`} checked={(votos[g.siglas] ?? "no") === o.v} onChange={() => poner(g.siglas, o.v)} />
                <span>{o.t}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <div className="pactometro-acciones">
          <button type="button" className="boton" disabled={!empezado} onClick={async () => {
            const url = `${enlace}?${consulta}`;
            try {
              if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Mi mayoría: ${si} síes`, url });
              else await navigator.clipboard.writeText(url);
              setCopiado(true);
            } catch { /* la persona ha cerrado el menú de compartir */ }
          }}>
            {copiado ? "Enlace listo" : "Compartir mi mayoría"}
          </button>
          <button type="button" className="boton boton-borde" disabled={!empezado} onClick={() => setVotos({})}>Empezar de cero</button>
        </div>
      </div>
    </div>
  );
}
