"use client";

import { useEffect, useRef, useState } from "react";

// Número que sube desde 0 cuando aparece en pantalla. Sin animación si el usuario la ha desactivado.
export function Contador({ valor, decimales = 0 }: { valor: number; decimales?: number }) {
  const formato = (v: number) =>
    v.toLocaleString("es-ES", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  const [mostrado, setMostrado] = useState(formato(valor));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMostrado(formato(0));
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        obs.disconnect();
        const inicio = performance.now();
        const duracion = 1200;
        const paso = (t: number) => {
          const p = Math.min((t - inicio) / duracion, 1);
          const suave = 1 - Math.pow(1 - p, 3);
          setMostrado(formato(valor * suave));
          if (p < 1) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  return (
    <span ref={ref} aria-label={formato(valor)}>
      {mostrado}
    </span>
  );
}
