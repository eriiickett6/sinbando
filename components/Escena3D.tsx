"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Congreso3D, Estado3D, Grupo3D } from "@/lib/escena3d/congreso3d";

/**
 * Lienzo 3D del Congreso. Carga three.js solo cuando se va a ver, se para cuando sale de la pantalla
 * y, si el navegador no tiene WebGL, enseña la alternativa plana (children).
 */
export function Escena3D({
  grupos,
  estado,
  etiqueta,
  onGrupo,
  children,
}: {
  grupos: Grupo3D[];
  estado: Estado3D;
  etiqueta: string;
  onGrupo?: (indice: number) => void;
  children?: ReactNode;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const api = useRef<Congreso3D | null>(null);
  const ultimo = useRef(estado);
  const despertar = useRef<() => void>(() => {});
  const [fase, setFase] = useState<"esperando" | "lista" | "sin3d">("esperando");
  const inicial = useRef(grupos);

  useEffect(() => {
    const c = caja.current!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vivo = true;
    let visible = false;
    let cargando = false;
    let marco = 0;
    let antes = 0;
    let restante = 0; // segundos de animación que quedan; cuenta tiempo de escena, no de reloj, para no cortarla en móviles lentos

    const paso = (ahora: number) => {
      marco = 0;
      const e = api.current;
      if (!e || !vivo) return;
      const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016);
      antes = ahora;
      e.avanzar(dt);
      e.dibujar();
      restante -= dt;
      if (visible && restante > 0) marco = requestAnimationFrame(paso);
    };
    despertar.current = () => {
      const e = api.current;
      if (!e || !visible) return;
      if (quieto) {
        for (let i = 0; i < 180; i++) e.avanzar(1 / 30);
        e.dibujar();
        return;
      }
      restante = 4.5;
      if (!marco) {
        antes = performance.now();
        marco = requestAnimationFrame(paso);
      }
    };
    const medir = () => {
      const r = c.getBoundingClientRect();
      if (!api.current || r.width < 10) return;
      api.current.medir(Math.round(r.width), Math.round(r.height));
      api.current.dibujar();
    };
    const cargar = async () => {
      if (cargando) return;
      cargando = true;
      try {
        const { crearCongreso3D } = await import("@/lib/escena3d/congreso3d");
        if (!vivo) return;
        api.current = crearCongreso3D(lienzo.current!, inicial.current);
        medir();
        api.current.poner(ultimo.current);
        setFase("lista");
        despertar.current();
      } catch {
        if (vivo) setFase("sin3d");
      }
    };
    const vista = new IntersectionObserver(
      ([x]) => {
        visible = x.isIntersecting;
        if (visible) {
          if (api.current) despertar.current();
          else void cargar();
        }
      },
      { rootMargin: "120px" },
    );
    const talla = new ResizeObserver(medir);
    vista.observe(c);
    talla.observe(c);
    return () => {
      vivo = false;
      cancelAnimationFrame(marco);
      vista.disconnect();
      talla.disconnect();
      api.current?.destruir();
      api.current = null;
    };
  }, []);

  useEffect(() => {
    ultimo.current = estado;
    api.current?.poner(estado);
    despertar.current();
  }, [estado]);

  return (
    <div className="escena3d" data-fase={fase} ref={caja}>
      {fase === "sin3d" ? (
        children
      ) : (
        <canvas
          ref={lienzo}
          role="img"
          aria-label={etiqueta}
          onClick={(ev) => {
            if (!onGrupo || !api.current) return;
            const r = ev.currentTarget.getBoundingClientRect();
            const g = api.current.grupoEn(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
            if (g !== null) onGrupo(g);
          }}
        />
      )}
      {fase === "esperando" && <p className="escena3d-espera">Montando la sala…</p>}
    </div>
  );
}
