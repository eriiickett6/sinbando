"use client";

import { useEffect, useState } from "react";
import { Escenario, type Escena } from "./Escenas";

// Reproductor del vídeo explicativo: pasa las escenas solo, con pausa y navegación.
export function Explicador({ escenas, titulo, mp4 }: { escenas: Escena[]; titulo: string; mp4?: string }) {
  const [i, setI] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const escena = escenas[i];

  useEffect(() => {
    if (!reproduciendo) return;
    const t = setTimeout(() => {
      if (i < escenas.length - 1) setI(i + 1);
      else setReproduciendo(false);
    }, escena.duracion * 1000);
    return () => clearTimeout(t);
  }, [i, reproduciendo, escena.duracion, escenas.length]);

  const total = escenas.reduce((s, e) => s + e.duracion, 0);

  return (
    <figure className="explicador" aria-label={`Vídeo explicativo: ${titulo}`}>
      <div className="escenario" data-reproduciendo={reproduciendo} aria-live="polite">
        {reproduciendo || i > 0 ? (
          <Escenario escena={escena} numero={i} total={escenas.length} />
        ) : (
          <button type="button" className="explicador-portada" onClick={() => setReproduciendo(true)}>
            <Escenario escena={escenas[0]} numero={0} total={escenas.length} />
            <span className="explicador-play">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
              Ver el caso en {Math.round(total)} segundos
            </span>
          </button>
        )}
        {reproduciendo && <div className={`explicador-progreso dur-${String(escena.duracion).replace(".", "-")}`} key={i} />}
      </div>
      <figcaption className="explicador-controles">
        <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
          Anterior
        </button>
        <button
          type="button"
          onClick={() => {
            if (!reproduciendo && i === escenas.length - 1) setI(0);
            setReproduciendo((r) => !r);
          }}
        >
          {reproduciendo ? "Pausar" : i === escenas.length - 1 ? "Ver otra vez" : "Reproducir"}
        </button>
        <button type="button" onClick={() => setI(Math.min(escenas.length - 1, i + 1))} disabled={i === escenas.length - 1}>
          Siguiente
        </button>
        <span className="explicador-paso">
          {i + 1} / {escenas.length}: {escena.titulo}
        </span>
        {mp4 && (
          <a className="explicador-descarga" href={mp4} download>
            Descargar para redes (MP4 vertical)
          </a>
        )}
      </figcaption>
    </figure>
  );
}
