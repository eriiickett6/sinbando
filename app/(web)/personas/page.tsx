import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { Sello } from "@/components/Sello";
import { nombresPartidos, todasLasPersonas } from "@/lib/consultas";

export const metadata: Metadata = {
  title: "Políticos condenados, investigados y absueltos: lista",
  description: "Todas las personas que aparecen en los casos de corrupción, con su situación exacta: condenadas, investigadas, pendientes de juicio o absueltas.",
};

export default function Personas() {
  const personas = todasLasPersonas();
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Condenados, investigados y absueltos</h1>
        <p>
          {personas.length} personas y organizaciones, cada una con su propia situación judicial. En un mismo caso puede
          haber condenados, absueltos e investigados.
        </p>
      </header>
      <div className="tabla-scroll" role="group" aria-label="Tabla" tabIndex={0}>
        <table>
          <caption className="sr">Personas y su situación judicial en cada caso</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Estado</th>
              <th scope="col">Caso</th>
              <th scope="col">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {personas.map((p) => (
              <tr key={p.nombre + p.caso.slug}>
                <th scope="row">
                  {p.nombre}
                  <span className="papel-persona">{p.papel}</span>
                </th>
                <td><Sello estado={p.estado} /></td>
                <td>
                  <Link href={`/casos/${p.caso.slug}`}>{p.caso.titulo}</Link>
                  <span className="papel-persona">{nombresPartidos(p.partidos)}</span>
                </td>
                <td>{p.detalle}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
