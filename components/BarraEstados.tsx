import Link from "next/link";
import { ESTADOS } from "@/lib/estado";
import type { Estado } from "@/lib/types";

// Colores en SVG (atributos, no estilos en línea) para respetar la CSP
export const COLOR_ESTADO: Record<Estado, string> = {
  condena_firme: "#a3171e",
  condena_supremo: "#8c1d4f",
  condena_recurrible: "#b4530a",
  anulada_parcial: "#8a6a00",
  pendiente_sentencia: "#1f5fa8",
  pendiente_juicio: "#3d6f9e",
  investigado: "#5a6270",
  sancion_administrativa: "#6c4a9e",
  sobreseido: "#6b7a6f",
  absuelto: "#2e7d4f",
  archivado: "#2e7d4f",
};

export function TiraEstados({ datos, alto = 22 }: { datos: { estado: Estado; total: number }[]; alto?: number }) {
  const total = datos.reduce((s, d) => s + d.total, 0) || 1;
  let x = 0;
  return (
    <svg viewBox={`0 0 1000 ${alto}`} preserveAspectRatio="none" aria-hidden="true" height={alto}>
      {datos.map((d) => {
        const ancho = (d.total / total) * 1000;
        const rect = (
          <rect key={d.estado} className="crecer" x={x} y={0} width={ancho} height={alto} fill={COLOR_ESTADO[d.estado]} stroke="#fff" strokeWidth={2} />
        );
        x += ancho;
        return rect;
      })}
    </svg>
  );
}

export function BarraEstados({ datos }: { datos: { estado: Estado; total: number }[] }) {
  return (
    <div className="barra-estados">
      <TiraEstados datos={datos} />
      <ul className="leyenda">
        {datos.map((d) => (
          <li key={d.estado}>
            <Link href={`/casos?estado=${d.estado}`}>
              <span className="punto" data-estado={d.estado} />
              {ESTADOS[d.estado].etiqueta} <b>{d.total}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
