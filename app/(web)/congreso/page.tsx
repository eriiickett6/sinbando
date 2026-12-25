import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { TarjetaDiputado } from "@/components/Diputado";
import { BarraReparto } from "@/components/Graficos";
import { JsonLd, migas } from "@/components/JsonLd";
import { cargoVisible, colorPartido, diputados, normaliza, PARTIDOS_XVI, sueldoDe } from "@/lib/diputados";
import { fechaLarga } from "@/lib/formato";
import { euros, sueldoMensual } from "@/lib/sueldos";

export const metadata: Metadata = {
  title: "Los 350 diputados del Congreso y cuánto cobran",
  description: "Lista de los 350 diputados de la XVI Legislatura con su sueldo, su cargo, su partido y su provincia. Busca los de la tuya.",
};

type Busqueda = Promise<{ provincia?: string; partido?: string; q?: string; cargo?: string }>;
const uno = (v: unknown) => (typeof v === "string" ? v.slice(0, 80) : "");

export default async function Congreso({ searchParams }: { searchParams: Busqueda }) {
  const b = await searchParams;
  const { lista, revisado, oficial } = diputados();
  const provincias = [...new Set(lista.map((d) => d.provincia))].sort((x, y) => x.localeCompare(y, "es"));
  const provincia = provincias.find((p) => p === uno(b.provincia));
  const partido = PARTIDOS_XVI[uno(b.partido)] ? uno(b.partido) : undefined;
  const q = uno(b.q).trim();
  const conCargo = b.cargo === "si";
  const terminos = normaliza(q).split(" ").filter(Boolean);
  const hallados = lista.filter(
    (d) =>
      (!provincia || d.provincia === provincia) &&
      (!partido || d.partido === partido) &&
      (!conCargo || cargoVisible(d)) &&
      terminos.every((t) => normaliza(`${d.nombre} ${d.conocido ?? ""}`).includes(t)),
  );
  const porPartido = new Map<string, number>();
  for (const d of lista) porPartido.set(d.partido, (porPartido.get(d.partido) ?? 0) + 1);
  const partes = [...porPartido.entries()].sort((x, y) => y[1] - x[1]).map(([nombre, valor]) => ({ nombre, valor, color: colorPartido(nombre) }));
  const mesa = lista.filter((d) => cargoVisible(d)).sort((x, y) => sueldoDe(y).total - sueldoDe(x).total);
  const grupos = new Map<string, typeof lista>();
  for (const d of hallados) grupos.set(d.provincia, [...(grupos.get(d.provincia) ?? []), d]);
  const filtrando = provincia || partido || q || conCargo;

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Los 350 diputados y cuánto cobran</h1>
        <p>
          Sin cargo, un diputado cobra {euros(sueldoMensual("Madrid").total)} al mes si lo eligió Madrid y {euros(sueldoMensual("").total)} si lo eligió otra provincia.{" "}
          <Link href="/sueldo-diputados">Así se calcula cada sueldo</Link>. También: <Link href="/senado">senadores</Link> y <Link href="/sueldos">Gobierno</Link>.
        </p>
      </header>
      <BarraReparto partes={partes} etiqueta="Diputados por partido" />

      <form className="buscador-lista filtro-diputados" action="/congreso">
        <div>
          <label>Nombre<input type="search" name="q" defaultValue={q} placeholder="Apellido o nombre" maxLength={80} /></label>
          <label>Provincia
            <select name="provincia" defaultValue={provincia ?? ""}>
              <option value="">Todas</option>
              {provincias.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>Partido
            <select name="partido" defaultValue={partido ?? ""}>
              <option value="">Todos</option>
              {partes.map((p) => <option key={p.nombre}>{p.nombre}</option>)}
            </select>
          </label>
          <button className="boton" type="submit">Buscar</button>
        </div>
      </form>

      {!filtrando && (
        <section className="bloque" aria-labelledby="t-mas">
          <h2 id="t-mas">Quién cobra más</h2>
          <p>Son la Mesa del Congreso, los portavoces y los ministros en funciones, que cobran el sueldo del Gobierno. Los portavoces cobrarán su complemento cuando se constituyan los grupos, con plazo hasta el 4 de enero. Faltan los cargos de las comisiones, que aún no se han repartido.</p>
          <ul className="rejilla-diputados">{mesa.map((d) => <TarjetaDiputado key={d.slug} d={d} provincia />)}</ul>
        </section>
      )}
      <Anuncio hueco="horizontal" />

      {filtrando ? (
        <p className="resultado-filtro" role="status">
          {hallados.length === 0 ? "No hay ningún diputado con esos filtros." : `${hallados.length} ${hallados.length === 1 ? "diputado" : "diputados"}.`} <Link href="/congreso">Ver los {lista.length}</Link>
        </p>
      ) : (
        <h2>Todos, por provincia</h2>
      )}
      {[...grupos.entries()].sort((x, y) => x[0].localeCompare(y[0], "es")).map(([prov, ds]) => (
        <section key={prov} className="provincia-bloque" aria-label={prov}>
          <h3>{prov} <span>{ds.length}</span></h3>
          <ul className="rejilla-diputados">{ds.map((d) => <TarjetaDiputado key={d.slug} d={d} />)}</ul>
        </section>
      ))}
      <p className="nota-datos">
        {oficial ? "Composición según los datos abiertos del Congreso" : "Composición según las candidaturas publicadas en el BOE y las renuncias conocidas"}, revisada el {fechaLarga(revisado)}. Si ves un error, <Link href="/rectificar">dínoslo</Link>.
      </p>
      <JsonLd datos={migas([["Portada", "/"], ["Diputados", "/congreso"]])} />
    </div>
  );
}
