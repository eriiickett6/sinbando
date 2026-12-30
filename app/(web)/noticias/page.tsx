import type { Metadata } from "next";
import { Anuncio } from "@/components/Anuncio";
import Link from "next/link";
import { fechaLarga } from "@/lib/formato";
import { diaNoticia, noticiasPublicadas } from "@/lib/noticias";
import { ultimosMovimientos } from "@/lib/consultas";

export const metadata: Metadata = {
  title: "Noticias de política en España hoy",
  description: "Últimas noticias de política: Congreso, Gobierno, tribunales y casos de corrupción. Resúmenes cortos y neutrales con enlace a la fuente.",
};

const POR_PAGINA = 30;
const TIPOS = { oficial: "Fuentes oficiales", prensa: "Resumen de prensa" } as const;

const nombreMes = (x: string) => {
  const t = new Date(`${x}-15T12:00:00Z`).toLocaleDateString("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });
  return t[0].toUpperCase() + t.slice(1);
};

export default async function PaginaNoticias({ searchParams }: { searchParams: Promise<{ tipo?: string; p?: string; mes?: string }> }) {
  const { tipo, p, mes: m } = await searchParams;
  const filtro = tipo === "oficial" || tipo === "prensa" ? tipo : undefined;
  const publicadas = noticiasPublicadas();
  const meses = [...new Set(publicadas.map((n) => diaNoticia(n).slice(0, 7)))];
  const mes = typeof m === "string" && meses.includes(m) ? m : undefined;
  const todas = publicadas.filter((n) => (!filtro || n.tipo === filtro) && (!mes || diaNoticia(n).startsWith(mes)));
  const ruta = (x: { tipo?: string; mes?: string; p?: number }) => {
    const q = new URLSearchParams();
    if (x.tipo) q.set("tipo", x.tipo);
    if (x.mes) q.set("mes", x.mes);
    if (x.p && x.p > 1) q.set("p", String(x.p));
    return q.size ? `/noticias?${q}` : "/noticias";
  };
  const pagina = Math.max(1, Number(p) || 1);
  const lista = todas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const movimientos = ultimosMovimientos(5);

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Noticias de política</h1>
        <p>
          Lo último de los tribunales, el Gobierno y la prensa, contado sin opinión y con el enlace a cada fuente. Las redacta una IA a
          partir de esas fuentes y se indica en cada noticia.
        </p>
      </header>

      <nav className="filtros-noticias" aria-label="Tipo de noticia">
        <Link href={ruta({ mes })} aria-current={!filtro ? "page" : undefined}>Todas</Link>
        {Object.entries(TIPOS).map(([k, v]) => (
          <Link key={k} href={ruta({ tipo: k, mes })} aria-current={filtro === k ? "page" : undefined}>
            {v}
          </Link>
        ))}
      </nav>
      <nav className="filtros-noticias filtros-meses" aria-label="Mes">
        <Link href={ruta({ tipo: filtro })} aria-current={!mes ? "page" : undefined}>Todos los meses</Link>
        {meses.map((x) => (
          <Link key={x} href={ruta({ tipo: filtro, mes: x })} aria-current={mes === x ? "page" : undefined}>{nombreMes(x)}</Link>
        ))}
      </nav>
      <p className="nota">
        Sin Bando abrió en diciembre de 2026. Las noticias de meses anteriores son de archivo: las hemos añadido después, con la fecha en
        que pasó cada cosa y el día en que las publicamos.
      </p>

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
                    <time dateTime={diaNoticia(n)}>{fechaLarga(diaNoticia(n))}</time>
                    {n.hecho && <span>Archivo</span>}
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
              {pagina > 1 && <Link href={ruta({ tipo: filtro, mes, p: pagina - 1 })}>Más recientes</Link>}
              {pagina * POR_PAGINA < todas.length && <Link href={ruta({ tipo: filtro, mes, p: pagina + 1 })}>Anteriores</Link>}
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
