import { notFound } from "next/navigation";
import { ANIMACION_DOC, PlatoDocumental, tomasDocumental } from "@/components/Documental";
import { casoPorSlug } from "@/lib/consultas";

type Params = Promise<{ slug: string }>;
type Busqueda = Promise<{ e?: string }>;

// Una toma del documental horizontal a 1920x1080. La graba scripts/grabar-videos.py con FORMATO=documental.
export default async function RodajeDocumental({ params, searchParams }: { params: Params; searchParams: Busqueda }) {
  const caso = casoPorSlug((await params).slug);
  if (!caso) notFound();
  const tomas = tomasDocumental(caso);
  const n = Math.min(Math.max(Number((await searchParams).e ?? 0) || 0, 0), tomas.length - 1);
  return (
    <main data-escenas={tomas.length} data-animacion={ANIMACION_DOC} data-narracion={tomas[n].narracion}>
      <PlatoDocumental caso={caso} toma={tomas[n]} numero={n} total={tomas.length} />
    </main>
  );
}
