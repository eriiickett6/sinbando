import { notFound } from "next/navigation";
import { ANIMACION, Plato, tomasDeCaso } from "@/components/Pelicula";
import { casoPorSlug } from "@/lib/consultas";

type Params = Promise<{ slug: string }>;
type Busqueda = Promise<{ e?: string }>;

// Muestra una sola toma a 1080x1920. La usa scripts/grabar-videos.py, que lee la narración de data-narracion.
export default async function Rodaje({ params, searchParams }: { params: Params; searchParams: Busqueda }) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();
  const tomas = tomasDeCaso(caso);
  const n = Math.min(Math.max(Number((await searchParams).e ?? 0) || 0, 0), tomas.length - 1);
  return (
    <main data-escenas={tomas.length} data-animacion={ANIMACION} data-narracion={tomas[n].narracion}>
      <Plato caso={caso} toma={tomas[n]} numero={n} total={tomas.length} />
    </main>
  );
}
