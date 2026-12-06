import type { Metadata } from "next";
import { BarraReparto, BarraVoto, Punto, SinDatos } from "@/components/Graficos";
import { senadores, votacionesSenado } from "@/lib/datos";
import { familiaDe } from "@/lib/familias";
import { fechaLarga } from "@/lib/formato";
import { posicion } from "@/lib/votaciones";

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
        <h1>Senado</h1>
        <SinDatos que="senadores" />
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
