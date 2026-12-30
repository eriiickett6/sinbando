import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Anuncio } from "@/components/Anuncio";
import { ListaHilos } from "@/components/ListaHilos";
import { CATEGORIAS_FORO } from "@/lib/foro";
import { hilosForo, recuentoForo } from "@/lib/foro-datos";
import { clienteServicio, usuarioActual } from "@/lib/sesion";

export const metadata: Metadata = {
  title: "Foro: debate de política con datos",
  description: "Debate sobre actualidad, corrupción, leyes, tu ayuntamiento y economía. Con cuenta gratuita y moderación.",
};

export default async function Foro() {
  if (!clienteServicio()) notFound();
  const [ultimos, recuento, usuario] = await Promise.all([hilosForo(undefined, 20), recuentoForo(), usuarioActual()]);
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Foro</h1>
        <p>
          Debate con argumentos sobre lo que pasa en la política española. Cualquiera puede leer; para escribir necesitas una cuenta gratis.
          Se permite criticar con dureza a partidos y cargos públicos, pero no insultar a nadie. <Link href="/normas">Normas</Link>.
        </p>
      </header>
      <div className="dos-columnas">
        <div>
          <section className="bloque" aria-labelledby="t-ultimos">
            <div className="cabeza-con-boton">
              <h2 id="t-ultimos">Últimos temas</h2>
              <Link className="boton" href={usuario ? "/foro/nuevo" : "/cuenta?volver=/foro/nuevo"}>Abrir un tema</Link>
            </div>
            {ultimos === null ? (
              <p className="nota">El foro se activará en cuanto la base de datos esté conectada.</p>
            ) : ultimos.length === 0 ? (
              <div className="panel">
                <p>Todavía no hay temas. Abre el primero: una duda sobre un caso, una votación que te haya sorprendido o algo de tu barrio.</p>
              </div>
            ) : (
              <ListaHilos hilos={ultimos} />
            )}
          </section>
        </div>
        <aside>
          <div className="panel">
            <h2>Secciones</h2>
            <ul className="lista-categorias">
              {CATEGORIAS_FORO.map((c) => (
                <li key={c.slug}>
                  <Link href={`/foro/${c.slug}`}>{c.nombre}</Link>
                  <span>{recuento[c.slug] ?? 0} temas</span>
                  <p>{c.texto}</p>
                </li>
              ))}
            </ul>
          </div>
          <Anuncio hueco="lateral" />
          <div className="panel">
            <h2>Debates en cada ficha</h2>
            <p>
              Además del foro, cada caso, votación, partido, ayuntamiento y distrito tiene su propio debate y una votación para que digas qué
              opinas.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
