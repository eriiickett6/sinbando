import { CONGRESO_2026 } from "@/lib/data/pactos";

const ORDEN = ["Frente Amplio", "EH Bildu", "BNG", "Compromís", "Adelante Andalucía", "PSOE", "ERC", "Junts", "PNV", "CC", "UPN-PP", "PP", "Vox"];

// Dibuja los 350 escaños como un hemiciclo, ordenados de izquierda a derecha.
export function Hemiciclo() {
  const grupos = ORDEN.map((s) => CONGRESO_2026.grupos.find((g) => g.siglas === s)!).filter(Boolean);
  const total = grupos.reduce((s, g) => s + g.escanos, 0);
  const filas = 11;
  const R = 190;
  const cx = 200;
  const cy = 205;
  const radios = Array.from({ length: filas }, (_, i) => 0.46 + (i * 0.54) / (filas - 1));
  const suma = radios.reduce((a, b) => a + b, 0);
  const porFila = radios.map((r) => Math.round((total * r) / suma));
  porFila[filas - 1] += total - porFila.reduce((a, b) => a + b, 0);

  const asientos: { x: number; y: number; ang: number }[] = [];
  radios.forEach((r, i) => {
    const n = porFila[i];
    for (let k = 0; k < n; k++) {
      const ang = Math.PI - (k * Math.PI) / (n - 1);
      asientos.push({ x: cx + R * r * Math.cos(ang), y: cy - R * r * Math.sin(ang), ang });
    }
  });
  asientos.sort((a, b) => b.ang - a.ang);
  const radioPunto = ((R * 0.54) / (filas - 1)) * 0.38;

  let i = 0;
  const bloques = grupos.map((g) => {
    const mios = asientos.slice(i, i + g.escanos);
    i += g.escanos;
    return { ...g, mios };
  });

  return (
    <figure className="hemiciclo">
      <svg viewBox="0 0 400 215" role="img" aria-labelledby="hemi-t">
        <title id="hemi-t">{`Reparto del Congreso tras el 29 de noviembre de 2026, con el voto exterior: ${grupos
          .map((g) => `${g.siglas} ${g.escanos}`)
          .join(", ")}.`}</title>
        {bloques.map((b) => (
          <g key={b.siglas} fill={b.color}>
            <title>{`${b.siglas}: ${b.escanos} escaños`}</title>
            {b.mios.map((a, k) => (
              <circle key={k} cx={a.x.toFixed(1)} cy={a.y.toFixed(1)} r={radioPunto.toFixed(2)} />
            ))}
          </g>
        ))}
        <text x={cx} y={cy - 20} textAnchor="middle" fontSize="28">
          350
        </text>
        <text x={cx} y={cy - 3} textAnchor="middle" fontSize="10" fontWeight="500">
          {`escaños, mayoría en ${CONGRESO_2026.mayoria}`}
        </text>
      </svg>
    </figure>
  );
}

export function LeyendaEscanos() {
  const grupos = [...CONGRESO_2026.grupos].sort((a, b) => b.escanos - a.escanos);
  return (
    <ul className="leyenda-escanos">
      {grupos.map((g) => (
        <li key={g.siglas}>
          <svg className="color-partido" viewBox="0 0 10 10" aria-hidden="true">
            <rect width="10" height="10" rx="2" fill={g.color} />
          </svg>
          {g.siglas === "Resto" ? "Resto de partidos" : g.siglas}
          <b>{g.escanos}</b>
        </li>
      ))}
    </ul>
  );
}
