import type { Metadata } from "next";
import { BarraReparto, BarraVoto, Punto } from "@/components/Graficos";
import { senadores, votacionesSenado } from "@/lib/datos";
import { familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { posicion } from "@/lib/votaciones";
import Link from "next/link";
import { CifrasPartidos, Fuentes, Tarjetas } from "@/components/Contexto";
import { SENADO } from "@/lib/data/instituciones";
import { PROXIMAS_CITAS } from "@/lib/data/gobiernos";

export const metadata: Metadata = {
  title: "Senado: senadores y votaciones",
  description: "Los senadores de cada provincia y comunidad, su grupo y lo que se vota en el Pleno del Senado.",
};

export default function Senado() {
  const datos = senadores();
  const votos = votacionesSenado();
  if (!datos) {
    return (
      <div className="contenedor pagina">
        <header className="pagina-cabeza">
          <h1>Senado</h1>
          <p>
            La cámara de los territorios: {SENADO.elegidos} senadores elegidos en las provincias e islas y el resto designados por los
            parlamentos autonómicos. Mayoría absoluta de los elegidos: {SENADO.mayoria}.
          </p>
        </header>
        <div className="dos-columnas">
          <div>
            <section className="bloque" aria-labelledby="t-29n">
              <h2 id="t-29n">Lo que salió el 29 de noviembre</h2>
              <CifrasPartidos
                unidad="senadores elegidos"
                filas={[
                  ...SENADO.resultado2026.map((r) => ({ clave: r.clave, siglas: r.siglas, valor: r.senadores })),
                  { clave: "vox", siglas: "Vox", valor: 5, detalle: "Ninguno por elección: los 5 son de designación autonómica." },
                ]}
              />
              <p>{SENADO.resumen}</p>
              <p>{SENADO.tresQuintos}</p>
              <Fuentes fuentes={[SENADO.fuente]} />
            </section>
            <Tarjetas titulo="Para qué sirve el Senado" items={SENADO.funciones} />
          </div>
          <aside>
            <div className="panel">
              <h2>Próximas fechas</h2>
              <ul>
                {PROXIMAS_CITAS.slice(0, 3).map((c) => (
                  <li key={c.fecha}>
                    <strong>{c.fecha.length > 7 ? fechaLarga(c.fecha) : "Enero de 2027"}:</strong> {c.texto}
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel">
              <h2>Lista de senadores</h2>
              <p>
                La lista completa de senadores, con su provincia y grupo, y las votaciones del Pleno se cargan desde los datos abiertos del
                Senado. Mientras tanto puedes consultarla en la{" "}
                <a href="https://www.senado.es/web/composicionorganizacion/senadores/composicionsenado/index.html" rel="noopener" target="_blank">
                  web oficial del Senado
                </a>
                .
              </p>
            </div>
            <div className="panel">
              <h2>Sigue leyendo</h2>
              <ul>
                <li><Link href="/negociacion">Negociación PP y Vox</Link></li>
                <li><Link href="/pactos">Pactos de gobierno</Link></li>
                <li><Link href="/congreso">Congreso de los Diputados</Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }
  const actuales = datos.senadores.filter((s) => !s.baja);
  const porGrupo = new Map<string, number>();
  for (const s of actuales) porGrupo.set(s.grupoSiglas || s.grupo, (porGrupo.get(s.grupoSiglas || s.grupo) ?? 0) + 1);
  const porLugar = new Map<string, typeof actuales>();
  for (const s of actuales) porLugar.set(s.lugar || "Sin dato", [...(porLugar.get(s.lugar || "Sin dato") ?? []), s]);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Senado</h1>
        <p>
          {actuales.length} senadores de la legislatura {datos.legislatura}: los elegidos en cada provincia y los designados por los
          parlamentos autonómicos. Datos abiertos del Senado, actualizados el {fechaLarga(datos.actualizado.slice(0, 10))}.
        </p>
      </header>
      <BarraReparto
        etiqueta="Senadores por grupo"
        partes={[...porGrupo.entries()].sort((a, b) => b[1] - a[1]).map(([g, n]) => ({ nombre: g, valor: n, color: familiaDe(g).color }))}
      />

      {votos && votos.votaciones.length > 0 && (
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

      <div className="provincias-diputados">
        {[...porLugar.entries()]
          .sort((a, b) => a[0].localeCompare(b[0], "es"))
          .map(([lugar, lista]) => (
            <section key={lugar} aria-label={lugar}>
              <h2>
                {lugar} <span>{lista.length}</span>
              </h2>
              <ul>
                {lista.map((s) => (
                  <li key={s.nombre}>
                    <Punto color={familiaDe(s.grupoSiglas || s.grupo).color} />
                    <span>{s.nombre}</span>
                    <em>
                      {s.grupoSiglas || s.grupo}
                      {s.procedencia ? `, ${s.procedencia.toLowerCase()}` : ""}
                    </em>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}
