import { notFound } from "next/navigation";
import { Escenario, escenasDeCaso } from "@/components/Escenas";
import { casoPorSlug } from "@/lib/consultas";

type Params = Promise<{ slug: string }>;
type Busqueda = Promise<{ e?: string }>;

// Muestra una sola escena a pantalla completa. La usa scripts/grabar-videos.py.
export default async function Rodaje({ params, searchParams }: { params: Params; searchParams: Busqueda }) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();
  const escenas = escenasDeCaso(caso, "redes");
  const n = Math.min(Math.max(Number((await searchParams).e ?? 0) || 0, 0), escenas.length - 1);
  return (
    <main className="escenario" data-escenas={escenas.length} data-duracion={escenas[n].duracion}>
      <Escenario escena={escenas[n]} numero={n} total={escenas.length} />
    </main>
  );
}
