import type { Metadata } from "next";
import Link from "next/link";
import { clienteServicio } from "@/lib/sesion";
import { notFound } from "next/navigation";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";
import { categoriaForo } from "@/lib/foro";
import { hiloForo } from "@/lib/foro-datos";
import { fechaLarga } from "@/lib/formato";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const h = await hiloForo((await params).id);
  return h ? { title: `${h.titulo} | Foro`, description: h.texto.slice(0, 155) } : { title: "Tema no encontrado" };
}

export default async function HiloForo({ params }: { params: Params }) {
  if (!clienteServicio()) notFound();
  const h = await hiloForo((await params).id);
  if (!h) notFound();
  const c = categoriaForo(h.categoria);
  return (
    <div className="contenedor pagina estrecha">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/foro">Foro</Link></li>
          {c && <li><Link href={`/foro/${c.slug}`}>{c.nombre}</Link></li>}
        </ol>
      </nav>
      <article className="hilo-abierto">
        <h1>{h.titulo}</h1>
        <p className="hilo-meta">
          <span>por <strong>{h.alias}</strong></span>
          <time dateTime={h.creado}>{fechaLarga(h.creado.slice(0, 10))}</time>
        </p>
        {h.texto.split(/\n{2,}/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>
      <Opinion hilo={`foro-${h.id}`} ruta={`/foro/hilo/${h.id}`} pregunta="¿Estás de acuerdo?" />
      <Comentarios hilo={`foro-${h.id}`} ruta={`/foro/hilo/${h.id}`} titulo="Respuestas" />
    </div>
  );
}
