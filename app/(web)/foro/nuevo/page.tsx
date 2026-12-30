import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { CATEGORIAS_FORO } from "@/lib/foro";
import { clienteServicio, usuarioActual } from "@/lib/sesion";
import { FormularioHilo } from "./FormularioHilo";

export const metadata: Metadata = { title: "Abrir un tema en el foro", robots: { index: false } };

export default async function NuevoHilo({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  if (!clienteServicio()) notFound();
  const usuario = await usuarioActual();
  if (!usuario) redirect("/cuenta?volver=/foro/nuevo");
  const { categoria } = await searchParams;
  return (
    <div className="contenedor pagina estrecha">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/foro">Foro</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <h1>Abrir un tema</h1>
        <p>Un buen tema tiene un título que se entiende solo y explica de dónde sale lo que cuentas. Si citas un dato, enlaza la ficha de la web.</p>
      </header>
      {usuario.alias ? (
        <FormularioHilo categorias={CATEGORIAS_FORO.map((c) => ({ slug: c.slug, nombre: c.nombre }))} categoria={categoria} />
      ) : (
        <p className="panel">
          Antes de escribir, <Link href="/cuenta">elige tu nombre público</Link>.
        </p>
      )}
    </div>
  );
}
