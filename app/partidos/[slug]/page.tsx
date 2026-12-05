import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilaCaso } from "@/components/FilaCaso";
import { partidoPorSlug, todosLosCasos } from "@/lib/consultas";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = partidoPorSlug((await params).slug);
  if (!p) return {};
  return { title: `${p.nombre}: casos documentados`, description: `Casos de ${p.siglas} con su estado judicial y fuentes.` };
}

export default async function FichaPartido({ params }: { params: Params }) {
  const partido = partidoPorSlug((await params).slug);
  if (!partido) notFound();
  const casos = todosLosCasos({ partido: partido.slug });

  return (
    <div className="contenedor">
      <nav className="miga" aria-label="Estás aquí">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/partidos">Partidos</Link></li>
          <li aria-current="page">{partido.siglas}</li>
        </ol>
      </nav>
      <h1>{partido.nombre}</h1>
      {partido.nota && <p className="lectura">{partido.nota}</p>}
      <p className="lectura">
        Que un caso aparezca aquí no significa que el partido esté condenado. Cada ficha explica qué relación tiene el
        partido con el caso.
      </p>
      <ul className="casos">
        {casos.map((c) => (
          <FilaCaso key={c.slug} caso={c} />
        ))}
      </ul>
    </div>
  );
}
