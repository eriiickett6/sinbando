import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { Sello } from "@/components/Sello";
import { VideoVertical } from "@/components/VideoVertical";
import { nombresPartidos, todosLosCasos } from "@/lib/consultas";
import { videoDeCaso } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Casos de corrupción explicados en vídeo",
  description: "Los casos de corrupción explicados en vídeos de menos de un minuto, con su estado judicial y sus fuentes.",
};

export default function Videos() {
  const casos = todosLosCasos()
    .map((c) => ({ caso: c, video: videoDeCaso(c.slug) }))
    .filter((x) => x.video);

  const guia = videoDeCaso("como-se-elige-presidente");

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Casos de corrupción explicados en vídeo</h1>
        <p>
          Cada caso explicado en un minuto, en vertical como en las redes. Si quieres verlo a fondo, mira los{" "}
          <Link href="/documentales">documentales</Link>.
        </p>
      </header>
      <ul className="galeria-videos">
        {guia && (
          <li>
            <VideoVertical mp4={guia.mp4} poster={guia.poster} titulo="Cómo se elige al presidente" />
            <div className="galeria-texto">
              <h2><Link href="/como-se-elige-presidente">Cómo se elige al presidente, en 3D</Link></h2>
              <p>Guía</p>
            </div>
          </li>
        )}
        {casos.map(({ caso, video }) => (
          <li key={caso.slug}>
            <VideoVertical mp4={video!.mp4} poster={video!.poster} titulo={caso.titulo} />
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
      <Anuncio hueco="horizontal" />
    </div>
  );
}
