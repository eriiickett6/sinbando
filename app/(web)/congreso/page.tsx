import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { BarraReparto, Punto, SinDatos } from "@/components/Graficos";
import { diputadosCongreso } from "@/lib/datos";
import { familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Diputados del Congreso por provincia",
  description: "Quién te representa en el Congreso: los diputados de cada provincia, su partido y su grupo.",
};

type Busqueda = Promise<{ provincia?: string }>;

export default async function Congreso({ searchParams }: { searchParams: Busqueda }) {
  const { provincia } = await searchParams;
  const datos = diputadosCongreso();
  if (!datos) {
    return (
      <div className="contenedor pagina">
        <h1>Diputados del Congreso</h1>
        <SinDatos que="diputados" />
      </div>
    );
  }
  const porGrupo = new Map<string, number>();
  for (const d of datos.diputados) porGrupo.set(d.grupo, (porGrupo.get(d.grupo) ?? 0) + 1);
  const partes = [...porGrupo.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([g, n]) => ({ nombre: g.replace("Grupo Parlamentario ", ""), valor: n, color: familiaDe(g).color }));
  const provincias = [...new Set(datos.diputados.map((d) => d.circunscripcion))].sort((a, b) => a.localeCompare(b, "es"));
  const elegida = provincias.find((p) => p === provincia);
  const lista = datos.diputados
    .filter((d) => !elegida || d.circunscripcion === elegida)
    .sort((a, b) => a.circunscripcion.localeCompare(b.circunscripcion, "es") || a.nombre.localeCompare(b.nombre, "es"));
  const grupos = new Map<string, typeof lista>();
  for (const d of lista) grupos.set(d.circunscripcion, [...(grupos.get(d.circunscripcion) ?? []), d]);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Diputados del Congreso</h1>
        <p>
          {datos.diputados.length} diputados. {datos.nota ?? ""} Datos abiertos del Congreso, actualizados el{" "}
          {fechaLarga(datos.actualizado.slice(0, 10))}. Para ver cómo vota cada uno, entra en las <Link href="/votaciones">votaciones</Link>.
        </p>
      </header>

      <BarraReparto partes={partes} etiqueta="Diputados por grupo" />

      <form className="buscador-lista" action="/congreso">
        <label htmlFor="provincia">Ver los diputados de una provincia</label>
        <div>
          <select id="provincia" name="provincia" defaultValue={elegida ?? ""}>
            <option value="">Todas las provincias</option>
            {provincias.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button className="boton" type="submit">
            Ver
          </button>
        </div>
      </form>

      <div className="provincias-diputados">
        {[...grupos.entries()].map(([prov, ds]) => (
          <section key={prov} aria-label={prov}>
            <h2>
              {prov} <span>{ds.length}</span>
            </h2>
            <ul>
              {ds.map((d) => (
                <li key={d.nombre}>
                  <Punto color={familiaDe(d.grupo).color} />
                  <span>{d.nombre}</span>
                  <em>{d.formacion}</em>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
