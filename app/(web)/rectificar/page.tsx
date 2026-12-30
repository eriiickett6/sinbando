import type { Metadata } from "next";
import { CASOS } from "@/lib/data/casos";
import { SITE } from "@/lib/site";
import { Formulario } from "./Formulario";

export const metadata: Metadata = {
  title: "Pedir una rectificación",
  description: "Si un dato de Sin Bando es incorrecto, pide que lo corrijamos.",
  robots: { index: false },
};

type Params = Promise<{ caso?: string | string[] }>;

export default async function Rectificar({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const pedido = Array.isArray(sp.caso) ? sp.caso[0] : sp.caso;
  const casos = CASOS.map((c) => ({ slug: c.slug, titulo: c.titulo })).sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
  const casoInicial = casos.some((c) => c.slug === pedido) ? (pedido as string) : "";

  return (
    <div className="contenedor pagina">
      <h1>Pedir una rectificación</h1>
      <p className="lectura">
        Si eres parte de un caso o ves un dato incorrecto, cuéntanos qué hay que cambiar. Si aportas un documento, lo
        revisamos antes. Las rectificaciones aceptadas quedan anotadas en la ficha con su fecha.
      </p>
      {process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY ? (
        <Formulario casos={casos} casoInicial={casoInicial} />
      ) : (
        <p className="lectura">
          Escríbenos a <a href={`mailto:${SITE.correo}?subject=Rectificaci%C3%B3n${casoInicial ? `%3A%20${casoInicial}` : ""}`}>{SITE.correo}</a>. Dinos
          en qué página está el dato, qué es incorrecto y, si lo tienes, el documento que lo demuestra.
        </p>
      )}
    </div>
  );
}
