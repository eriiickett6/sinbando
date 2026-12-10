import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import { ListaCasos } from "@/components/ListaCasos";
import { todosLosCasos } from "@/lib/consultas";
import { PARTIDOS } from "@/lib/data/partidos";

export const metadata: Metadata = {
  title: "Casos",
  description: "Todos los casos de corrupción documentados, con su estado judicial y sus fuentes oficiales.",
};

type Params = Promise<{ estado?: string | string[]; partido?: string | string[] }>;
const unico = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Casos({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const casos = todosLosCasos();
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Casos</h1>
        <p>
          {casos.length} casos de {PARTIDOS.length} partidos, ordenados de la situación más definitiva a la menos:
          primero las condenas firmes, al final los archivos.
        </p>
      </header>
      <Anuncio hueco="horizontal" />
      <ListaCasos casos={casos} partidos={PARTIDOS} inicialEstado={unico(sp.estado)} inicialPartido={unico(sp.partido)} />
    </div>
  );
}
