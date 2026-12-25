import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { fechaLarga } from "@/lib/formato";
import { noticiasPublicadas } from "@/lib/noticias";
import { ultimosMovimientos } from "@/lib/consultas";

export const metadata: Metadata = {
  title: "Noticias de política",
  description: "Lo último de tribunales, Gobierno y Parlamento, redactado de forma neutral y siempre con enlace a la fuente original.",
};

const POR_PAGINA = 30;
const TIPOS = { oficial: "Fuentes oficiales", prensa: "Resumen de prensa" } as const;

export default async function PaginaNoticias({ searchParams }: { searchParams: Promise<{ tipo?: string; p?: string }> }) {
  const { tipo, p } = await searchParams;
  const filtro = tipo === "oficial" || tipo === "prensa" ? tipo : undefined;
  const todas = noticiasPublicadas().filter((n) => !filtro || n.tipo === filtro);
  const pagina = Math.max(1, Number(p) || 1);
  const lista = todas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const movimientos = ultimosMovimientos(5);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Noticias</h1>
        <p>
          Lo último de los tribunales, el Gobierno y la prensa, contado sin opinión y con el enlace a cada fuente. Las redacta una IA a
          partir de esas fuentes y se indica en cada noticia.
        </p>
      </header>

      <nav className="filtros-noticias" aria-label="Tipo de noticia">
        <Link href="/noticias" aria-current={!filtro ? "page" : undefined}>Todas</Link>
        {Object.entries(TIPOS).map(([k, v]) => (
          <Link key={k} href={`/noticias?tipo=${k}`} aria-current={filtro === k ? "page" : undefined}>
            {v}
          </Link>
        ))}
      </nav>

      <div className="noticias-rejilla">
        <div>
          {lista.length === 0 ? (
            <p className="nota">Todavía no hay noticias publicadas. Se añaden solas cada dos horas.</p>
          ) : (
            <ol className="lista-noticias">
              {lista.map((n) => (
                <li key={n.slug}>
                  <p className="noticia-meta">
                    <span className="noticia-tipo" data-tipo={n.tipo}>{n.tipo === "oficial" ? "Fuente oficial" : "Resumen de prensa"}</span>
                    <time dateTime={n.publicada ?? n.creada}>{fechaLarga((n.publicada ?? n.creada).slice(0, 10))}</time>
                  </p>
                  <h2>
                    <Link href={`/noticias/${n.slug}`}>{n.titulo}</Link>
                  </h2>
                  <p>{n.entradilla}</p>
                </li>
              ))}
            </ol>
          )}
          {todas.length > POR_PAGINA && (
            <nav className="paginacion" aria-label="Páginas">
              {pagina > 1 && <Link href={`/noticias?${filtro ? `tipo=${filtro}&` : ""}p=${pagina - 1}`}>Más recientes</Link>}
              {pagina * POR_PAGINA < todas.length && <Link href={`/noticias?${filtro ? `tipo=${filtro}&` : ""}p=${pagina + 1}`}>Anteriores</Link>}
            </nav>
          )}
        </div>
        <aside aria-labelledby="t-mov">
          <h2 id="t-mov" className="portada-subtitulo">Novedades en los casos</h2>
          <ul className="lista-simple">
            {movimientos.map((m) => (
              <li key={`${m.caso.slug}-${m.fecha}`}>
                <Link href={`/casos/${m.caso.slug}`}>{m.caso.titulo}</Link>
                <span className="nota"> · {fechaLarga(m.fecha)}</span>
              </li>
            ))}
          </ul>
          <p className="nota">
            <Link href="/votaciones">Últimas votaciones del Congreso</Link>
          </p>
        </aside>
      </div>
      <Anuncio hueco="horizontal" />
    </div>
  );
}
