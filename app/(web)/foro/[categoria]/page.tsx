import type { Metadata } from "next";
import Link from "next/link";
import { clienteServicio } from "@/lib/sesion";
import { notFound } from "next/navigation";
import { ListaHilos } from "@/components/ListaHilos";
import { CATEGORIAS_FORO, categoriaForo } from "@/lib/foro";
import { hilosForo } from "@/lib/foro-datos";

type Params = Promise<{ categoria: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const c = categoriaForo((await params).categoria);
  return c ? { title: `Foro: ${c.nombre}`, description: c.texto } : { title: "Sección no encontrada" };
}

export default async function CategoriaForo({ params }: { params: Params }) {
  if (!clienteServicio()) notFound();
  const c = categoriaForo((await params).categoria);
  if (!c) notFound();
  const hilos = await hilosForo(c.slug, 100);
  return (
    <div className="contenedor pagina">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/foro">Foro</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>{c.nombre}</h1>
        <p>{c.texto}</p>
      </header>
      <div className="cabeza-con-boton">
        <p className="contador-resultados">{hilos?.length ?? 0} temas</p>
        <Link className="boton" href={`/foro/nuevo?categoria=${c.slug}`}>Abrir un tema aquí</Link>
      </div>
      {hilos && hilos.length > 0 ? (
        <ListaHilos hilos={hilos} conCategoria={false} />
      ) : (
        <div className="panel">
          <p>Todavía no hay temas en esta sección. Otras secciones:</p>
          <ul className="lista-compacta">
            {CATEGORIAS_FORO.filter((x) => x.slug !== c.slug).map((x) => (
              <li key={x.slug}><Link href={`/foro/${x.slug}`}>{x.nombre}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
