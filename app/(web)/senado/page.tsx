import type { Metadata } from "next";
import Link from "next/link";
import { Anuncio } from "@/components/Anuncio";
import { Fuentes, Tarjetas } from "@/components/Contexto";
import { TarjetaCargo } from "@/components/Diputado";
import { BarraReparto, BarraVoto, Punto } from "@/components/Graficos";
import { JsonLd, migas } from "@/components/JsonLd";
import { SENADO } from "@/lib/data/instituciones";
import { votacionesSenado } from "@/lib/datos";
import { colorPartido, normaliza } from "@/lib/diputados";
import { familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { cargoSenador, senadoXVI, sueldoSenador, type SenadorXVI } from "@/lib/senadores";
import { euros, sueldoSenado } from "@/lib/sueldos";
import { posicion } from "@/lib/votaciones";

export const metadata: Metadata = {
  title: "Los senadores y cuánto cobran",
  description: "Lista de senadores de la XVI Legislatura con su sueldo, su cargo, su partido y quién los eligió: las urnas o su parlamento autonómico.",
};

type Busqueda = Promise<{ lugar?: string; partido?: string; q?: string }>;
const uno = (v: unknown) => (typeof v === "string" ? v.slice(0, 80) : "");

function Tarjeta({ s, lugar }: { s: SenadorXVI; lugar?: boolean }) {
  const cargo = cargoSenador(s);
  return <TarjetaCargo d={s} href={`/senado/${s.slug}`} importe={sueldoSenador(s).total} detalle={[cargo, lugar || !cargo ? `Por ${s.provincia}` : null].filter(Boolean).join(". ")} />;
}

export default async function Senado({ searchParams }: { searchParams: Busqueda }) {
  const b = await searchParams;
  const { lista, total, revisado, oficial } = senadoXVI();
  const votos = votacionesSenado();
  const lugares = [...new Set(lista.map((s) => s.provincia))].sort((x, y) => x.localeCompare(y, "es"));
  const cuenta = new Map<string, number>();
  for (const s of lista) cuenta.set(s.partido, (cuenta.get(s.partido) ?? 0) + 1);
  const partes = [...cuenta.entries()].sort((x, y) => y[1] - x[1]).map(([nombre, valor]) => ({ nombre, valor, color: colorPartido(nombre) }));
  const lugar = lugares.find((l) => l === uno(b.lugar));
  const partido = cuenta.has(uno(b.partido)) ? uno(b.partido) : undefined;
  const q = uno(b.q).trim();
  const terminos = normaliza(q).split(" ").filter(Boolean);
  const hallados = lista.filter((s) => (!lugar || s.provincia === lugar) && (!partido || s.partido === partido) && terminos.every((t) => normaliza(`${s.nombre} ${s.conocido ?? ""}`).includes(t)));
  const conCargo = lista.filter((s) => cargoSenador(s)).sort((x, y) => sueldoSenador(y).total - sueldoSenador(x).total);
  const filtrando = lugar || partido || q;
  const porLugar = (ls: SenadorXVI[]) => {
    const m = new Map<string, SenadorXVI[]>();
    for (const s of ls) m.set(s.provincia, [...(m.get(s.provincia) ?? []), s]);
    return [...m.entries()].sort((x, y) => x[0].localeCompare(y[0], "es"));
  };
  const bloques = [
    { t: "Elegidos en las urnas", l: hallados.filter((s) => !s.designadoPor) },
    { t: "Designados por los parlamentos autonómicos", l: hallados.filter((s) => s.designadoPor) },
  ].filter((x) => x.l.length);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Los senadores y cuánto cobran</h1>
        <p>
          Sin cargo, un senador cobra {euros(sueldoSenado(true).total)} al mes si representa a Madrid y {euros(sueldoSenado(false).total)} si viene de otro sitio, en 14 pagas.{" "}
          <Link href="/sueldos">Compáralo con diputados y ministros</Link>.
        </p>
      </header>
      <BarraReparto partes={partes} etiqueta="Senadores por partido" />
      <form className="buscador-lista filtro-diputados" action="/senado">
        <div>
          <label>Nombre<input type="search" name="q" defaultValue={q} placeholder="Apellido o nombre" maxLength={80} /></label>
          <label>Provincia, isla o comunidad
            <select name="lugar" defaultValue={lugar ?? ""}><option value="">Todas</option>{lugares.map((l) => <option key={l}>{l}</option>)}</select>
          </label>
          <label>Partido
            <select name="partido" defaultValue={partido ?? ""}><option value="">Todos</option>{partes.map((p) => <option key={p.nombre}>{p.nombre}</option>)}</select>
          </label>
          <button className="boton" type="submit">Buscar</button>
        </div>
      </form>

      {!filtrando && (
        <>
          <section className="bloque" aria-labelledby="t-mas">
            <h2 id="t-mas">Quién cobra más</h2>
            <p>Son la Mesa del Senado, los portavoces conocidos y un ministro en funciones. Los portavoces cobrarán su complemento cuando se constituyan los grupos, con plazo hasta el 30 de diciembre.</p>
            <ul className="rejilla-diputados">{conCargo.map((s) => <Tarjeta key={s.slug} s={s} lugar />)}</ul>
          </section>
          <Anuncio hueco="horizontal" />
          <section className="bloque" aria-labelledby="t-29n">
            <h2 id="t-29n">Quién manda en el Senado</h2>
            <p>{SENADO.resumen}</p>
            <p>{SENADO.tresQuintos}</p>
            <Fuentes fuentes={[SENADO.fuente]} />
          </section>
          <Tarjetas titulo="Para qué sirve el Senado" items={SENADO.funciones} />
        </>
      )}

      {!filtrando && votos && votos.votaciones.length > 0 && (
        <section className="bloque" aria-labelledby="t-votos">
          <h2 id="t-votos">Últimas votaciones del Pleno</h2>
          <ol className="lista-votaciones">
            {votos.votaciones.slice(0, 40).map((v) => {
              const grupos = new Map<string, { S: number; N: number; A: number; X: number }>();
              for (const x of v.votos) {
                const g = grupos.get(x.g) ?? { S: 0, N: 0, A: 0, X: 0 };
                if (x.v in g) g[x.v as "S"]++;
                grupos.set(x.g, g);
              }
              const aprobada = v.totales.si > v.totales.no;
              return (
                <li key={v.id}>
                  <div className="votacion-meta">
                    <span>{v.fecha}</span>
                    <span>{v.seccion}</span>
                    <span className="resultado" data-aprobada={aprobada}>
                      {aprobada ? "Aprobada" : "Rechazada"}
                    </span>
                  </div>
                  <h3>{v.titulo}</h3>
                  <BarraVoto totales={v.totales} />
                  <ul className="votacion-grupos">
                    {[...grupos.entries()].map(([g, c]) => (
                      <li key={g}>
                        <Punto color={familiaDe(g).color} />
                        {g}: <b>{posicion(c)}</b>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {filtrando && (
        <p className="resultado-filtro" role="status">
          {hallados.length === 0 ? "No hay ningún senador con esos filtros." : `${hallados.length} ${hallados.length === 1 ? "senador" : "senadores"}.`} <Link href="/senado">Ver todos</Link>
        </p>
      )}
      {bloques.map((x) => (
        <section key={x.t} className="bloque">
          <h2>{x.t}</h2>
          {porLugar(x.l).map(([l, ss]) => (
            <div key={l} className="provincia-bloque">
              <h3>{l} <span>{ss.length}</span></h3>
              <ul className="rejilla-diputados">{ss.map((s) => <Tarjeta key={s.slug} s={s} />)}</ul>
            </div>
          ))}
        </section>
      ))}
      <p className="nota-datos">
        {oficial
          ? `Composición según los datos abiertos del Senado, actualizada el ${fechaLarga(revisado)}.`
          : `Lista de ${lista.length} senadores, revisada el ${fechaLarga(revisado)}. El Senado se constituyó con ${total}: faltan por identificar los relevos de Eva Redondo en las Corts Valencianes y de Idurre Bideguren en el Parlamento Vasco, que ahora ocupan un escaño elegido en las urnas.`}{" "}
        ¿Ves un error? <Link href="/rectificar">Dínoslo</Link>.
      </p>
      <JsonLd datos={migas([["Portada", "/"], ["Senadores", "/senado"]])} />
    </div>
  );
}
