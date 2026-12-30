import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { Sello } from "@/components/Sello";
import { VideoVertical } from "@/components/VideoVertical";
import { nombresPartidos, todosLosCasos } from "@/lib/consultas";
import { documentalDeCaso } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Documentales",
  description: "Los casos de corrupción explicados por capítulos en vídeos horizontales con narración, documentos y cronología.",
};

export default function Documentales() {
  const casos = todosLosCasos()
    .map((c) => ({ caso: c, doc: documentalDeCaso(c.slug) }))
    .filter((x) => x.doc);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Documentales</h1>
        <p>
          Cada caso, por capítulos y con más detalle que en los vídeos cortos. Los documentos que aparecen son recreaciones; los
          originales están en la ficha de cada caso.
        </p>
      </header>
      {casos.length === 0 ? (
        <p>Todavía no hay documentales publicados.</p>
      ) : (
        <ul className="galeria-documentales">
          {casos.map(({ caso, doc }) => (
            <li key={caso.slug}>
              <VideoVertical mp4={doc!.mp4} poster={doc!.poster} titulo={caso.titulo} horizontal etiqueta="Documental" />
              <div className="galeria-texto">
                <Sello estado={caso.estado} />
                <h2>
                  <Link href={`/casos/${caso.slug}`}>{caso.titulo}</Link>
                </h2>
                <p>{nombresPartidos(caso.partidos)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Anuncio hueco="horizontal" />
    </div>
  );
}
