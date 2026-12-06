import type { Totales } from "@/lib/datos";

const COLOR = { si: "#2e7d4f", no: "#a3171e", abst: "#c99a06", novotan: "#c3cad4" };

// Barra horizontal con el reparto de votos. Usa atributos SVG (la CSP no permite estilos en línea).
export function BarraVoto({ totales, alto = 10 }: { totales: Totales; alto?: number }) {
  const partes = [
    ["si", totales.si],
    ["no", totales.no],
    ["abst", totales.abst],
    ["novotan", totales.novotan],
  ] as const;
  const total = partes.reduce((s, [, v]) => s + v, 0) || 1;
  let x = 0;
  return (
    <svg className="barra-voto" viewBox={`0 0 100 ${alto}`} preserveAspectRatio="none" role="img" aria-label={`${totales.si} a favor, ${totales.no} en contra, ${totales.abst} abstenciones, ${totales.novotan} no votan`}>
      {partes.map(([k, v]) => {
        const w = (v / total) * 100;
        const r = <rect key={k} x={x} y={0} width={w} height={alto} fill={COLOR[k]} />;
        x += w;
        return r;
      })}
    </svg>
  );
}

export function Punto({ color }: { color: string }) {
  return (
    <svg className="punto" viewBox="0 0 10 10" aria-hidden="true">
      <circle cx="5" cy="5" r="5" fill={color} />
    </svg>
  );
}

export function BarraReparto({ partes, etiqueta }: { partes: { nombre: string; valor: number; color: string }[]; etiqueta: string }) {
  const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
  let x = 0;
  return (
    <figure className="reparto">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label={`${etiqueta}: ${partes.map((p) => `${p.nombre} ${p.valor}`).join(", ")}`}>
        {partes.map((p) => {
          const w = (p.valor / total) * 100;
          const r = <rect key={p.nombre} x={x} y={0} width={w} height={8} fill={p.color} />;
          x += w;
          return r;
        })}
      </svg>
      <figcaption>
        <ul className="leyenda-reparto">
          {partes.map((p) => (
            <li key={p.nombre}>
              <Punto color={p.color} />
              {p.nombre} <b>{p.valor.toLocaleString("es-ES")}</b>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

export function SinDatos({ que }: { que: string }) {
  return (
    <div className="sin-datos">
      <p>
        <strong>Todavía no hay datos de {que}.</strong> Se descargan cada noche de la fuente oficial. Si acabas de instalar la web,
        aparecerán tras la primera importación.
      </p>
    </div>
  );
}
