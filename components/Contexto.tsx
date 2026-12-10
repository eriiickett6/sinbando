import { Insignia } from "./Insignia";
import { numero } from "@/lib/formato";

type Fuente = { titulo: string; url: string };

/** Rejilla de tarjetas explicativas ("cómo funciona"). */
export function Tarjetas({ titulo, items }: { titulo: string; items: { titulo: string; texto: string }[] }) {
  return (
    <section className="bloque" aria-label={titulo}>
      <h2>{titulo}</h2>
      <ul className="tarjetas-info">
        {items.map((i) => (
          <li key={i.titulo}>
            <h3>{i.titulo}</h3>
            <p>{i.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Cifras grandes por partido, con su insignia. */
export function CifrasPartidos({
  filas,
  unidad,
}: {
  filas: { clave: string; siglas: string; valor: number; detalle?: string }[];
  unidad: string;
}) {
  const max = Math.max(...filas.map((f) => f.valor));
  return (
    <ul className="cifras-partidos">
      {filas.map((f) => (
        <li key={f.clave + f.siglas} data-partido={f.clave}>
          <Insignia clave={f.clave} siglas={f.siglas} />
          <span className="cifra-grande">{numero(f.valor)}</span>
          <span className="cifra-unidad">{unidad}</span>
          <svg className="cifra-barra" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
            <rect x="0" y="0" width="100" height="6" fill="#e3e7ec" />
            <rect className="cifra-relleno" x="0" y="0" width={(f.valor / max) * 100} height="6" />
          </svg>
          {f.detalle && <span className="cifra-detalle">{f.detalle}</span>}
        </li>
      ))}
    </ul>
  );
}

export function Fuentes({ fuentes }: { fuentes: Fuente[] }) {
  return (
    <p className="nota">
      Fuente{fuentes.length > 1 ? "s" : ""}:{" "}
      {fuentes.map((f, i) => (
        <span key={f.url}>
          {i > 0 && " · "}
          <a href={f.url} rel="noopener nofollow" target="_blank">
            {f.titulo}
          </a>
        </span>
      ))}
      .
    </p>
  );
}
