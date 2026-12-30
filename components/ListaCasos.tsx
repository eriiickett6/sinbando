"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { TarjetaCaso } from "./TarjetaCaso";
import { ESTADOS } from "@/lib/estado";
import type { Caso, Estado, Partido } from "@/lib/types";

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function ListaCasos({
  casos,
  partidos,
  inicialEstado,
  inicialPartido,
}: {
  casos: Caso[];
  partidos: Partido[];
  inicialEstado?: string;
  inicialPartido?: string;
}) {
  const router = useRouter();
  const estadosPresentes = useMemo(
    () => (Object.keys(ESTADOS) as Estado[]).filter((e) => casos.some((c) => c.estado === e)),
    [casos],
  );
  const [estado, setEstado] = useState<Estado | "">(
    estadosPresentes.includes(inicialEstado as Estado) ? (inicialEstado as Estado) : "",
  );
  const [partido, setPartido] = useState(partidos.some((p) => p.slug === inicialPartido) ? inicialPartido! : "");
  const [texto, setTexto] = useState("");
  const [version, setVersion] = useState(0);

  function aplicar(nuevoEstado: Estado | "", nuevoPartido: string) {
    const cambiar = () => {
      setEstado(nuevoEstado);
      setPartido(nuevoPartido);
      setVersion((v) => v + 1);
    };
    // Transición suave en navegadores que la soportan
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doc.startViewTransition(cambiar);
    } else {
      cambiar();
    }
    const q = new URLSearchParams();
    if (nuevoEstado) q.set("estado", nuevoEstado);
    if (nuevoPartido) q.set("partido", nuevoPartido);
    router.replace(q.size ? `/casos?${q}` : "/casos", { scroll: false });
  }

  const visibles = casos.filter((c) => {
    if (estado && c.estado !== estado) return false;
    if (partido && !c.partidos.includes(partido)) return false;
    if (texto.trim()) {
      const bolsa = normalizar([c.titulo, c.entradilla, c.tribunal, ...c.personas.map((p) => p.nombre)].join(" "));
      return normalizar(texto.trim())
        .split(/\s+/)
        .every((p) => bolsa.includes(p));
    }
    return true;
  });

  return (
    <>
      <div className="filtros-barra" role="search" aria-label="Filtrar casos">
        <label className="sr" htmlFor="filtro-texto">
          Buscar en los casos
        </label>
        <input
          id="filtro-texto"
          type="search"
          placeholder="Buscar por nombre, caso o tribunal"
          value={texto}
          maxLength={80}
          onChange={(e) => setTexto(e.target.value)}
        />
        <p className="filtros-titulo" id="t-partido">
          Partido
        </p>
        <div className="filtros-chips" role="group" aria-labelledby="t-partido">
          <button type="button" className="chip" aria-pressed={partido === ""} onClick={() => aplicar(estado, "")}>
            Todos
          </button>
          {partidos.map((p) => (
            <button
              key={p.slug}
              type="button"
              className="chip"
              data-partido={p.slug}
              aria-pressed={partido === p.slug}
              onClick={() => aplicar(estado, partido === p.slug ? "" : p.slug)}
            >
              {p.siglas}
            </button>
          ))}
        </div>
        <p className="filtros-titulo" id="t-estado">
          Estado judicial
        </p>
        <div className="filtros-chips" role="group" aria-labelledby="t-estado">
          <button type="button" className="chip" aria-pressed={estado === ""} onClick={() => aplicar("", partido)}>
            Todos
          </button>
          {estadosPresentes.map((e) => (
            <button
              key={e}
              type="button"
              className="chip"
              aria-pressed={estado === e}
              onClick={() => aplicar(estado === e ? "" : e, partido)}
            >
              {ESTADOS[e].etiqueta}
            </button>
          ))}
        </div>
      </div>

      <h2 className="sr">Lista de casos</h2>
      <p className="contador-resultados" aria-live="polite">
        {visibles.length === 1 ? "1 caso" : `${visibles.length} casos`}
      </p>

      {visibles.length > 0 ? (
        <ul key={version} className="casos casos-animada">
          {visibles.map((c) => (
            <TarjetaCaso key={c.slug} caso={c} />
          ))}
        </ul>
      ) : (
        <p className="lista-vacia">
          No hay casos con estos filtros todavía.{" "}
          <button type="button" className="chip" onClick={() => { setTexto(""); aplicar("", ""); }}>
            Quitar filtros
          </button>
        </p>
      )}
    </>
  );
}
