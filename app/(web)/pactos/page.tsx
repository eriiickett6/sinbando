import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { Hemiciclo, LeyendaEscanos } from "@/components/Hemiciclo";
import { CONGRESO_2026, PACTOS } from "@/lib/data/pactos";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Pactos de gobierno en España: qué se firmó y quién",
  description: "Los pactos de investidura y de gobierno desde 2023, con lo que se firmó en cada uno, y cómo queda el Congreso tras las elecciones de 2026.",
};

export default function Pactos() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Pactos de gobierno en España</h1>
        <p>Quién ha apoyado a quién para gobernar, y a cambio de qué, desde las elecciones de 2023.</p>
      </header>

      <section className="seccion hemiciclo-bloque" aria-labelledby="t-congreso">
        <Hemiciclo />
        <div>
          <h2 id="t-congreso">El Congreso tras el 29 de noviembre de 2026</h2>
          <p>{CONGRESO_2026.estado} Hacen falta {CONGRESO_2026.mayoria} escaños para la mayoría absoluta.</p>
          <p>
            <Link href="/negociacion">Qué se sabe de la negociación entre PP y Vox</Link>
          </p>
          <LeyendaEscanos />
          <p className="aviso">
            Fuente:{" "}
            <a href={CONGRESO_2026.fuente.url} rel="noopener noreferrer nofollow">
              {CONGRESO_2026.fuente.titulo}
            </a>
            . Con ese reparto se constituyeron las Cortes el 23 de diciembre.
          </p>
        </div>
      </section>
      <Anuncio hueco="horizontal" />

      <section aria-labelledby="t-linea">
        <h2 id="t-linea">Cronología</h2>
        <ol className="linea">
          {PACTOS.map((p) => (
            <li key={p.fecha} className="revelar">
              <time dateTime={p.fecha}>{fechaLarga(p.fecha)}</time>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
              <ul className="etiquetas" aria-label="Partidos implicados">
                {p.partidos.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {p.fuente && (
                <p className="aviso">
                  <a href={p.fuente.url} rel="noopener noreferrer nofollow">
                    {p.fuente.titulo}
                  </a>
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
