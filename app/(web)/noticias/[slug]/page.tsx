import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";
import { Anuncio } from "@/components/Anuncio";
import { fechaLarga } from "@/lib/formato";
import { noticia, diaNoticia, noticiasPublicadas } from "@/lib/noticias";
import { partidoPorSlug } from "@/lib/consultas";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

/** La entradilla sola suele quedar corta en el buscador: se completa con las primeras frases de la noticia. */
function resumen(n: { entradilla: string; parrafos: string[] }) {
  let t = n.entradilla;
  for (const f of (n.parrafos[0] ?? "").split(/(?<=[.?!])\s+(?=[A-ZÁÉÍÓÚÑ«])/)) {
    if (t.length >= 110 || t.length + f.length > 159) break;
    t += ` ${f}`;
  }
  return t;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = noticia(slug);
  if (!n || n.estado !== "publicada") return { title: "Noticia no encontrada" };
  return { title: n.titulo, description: resumen(n), openGraph: { type: "article", title: n.titulo, description: n.entradilla } };
}

export default async function PaginaNoticia({ params }: Props) {
  const { slug } = await params;
  const n = noticia(slug);
  if (!n || n.estado !== "publicada") notFound();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // Primero las que comparten ficha o votación, luego las del mismo partido y las más cercanas en el tiempo
  const rutas = new Set(n.relacionado?.map((r) => r.ruta));
  const lejos = (o: typeof n) => Math.abs(Date.parse(diaNoticia(o)) - Date.parse(diaNoticia(n))) / 86400000;
  const puntos = (o: typeof n) => (o.relacionado?.some((r) => rutas.has(r.ruta)) ? 100 : 0) + (o.partidos.some((p) => n.partidos.includes(p)) ? 10 : 0) + (o.tipo === n.tipo ? 5 : 0) - Math.min(lejos(o) / 10, 20);
  const otras = noticiasPublicadas().filter((o) => o.slug !== n.slug).sort((a, b) => puntos(b) - puntos(a)).slice(0, 5);
  const fecha = n.publicada ?? n.creada;
  const partidos = n.partidos.map(partidoPorSlug).filter((p) => p !== undefined);

  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: n.titulo,
    description: n.entradilla,
    datePublished: fecha,
    publisher: { "@type": "Organization", name: SITE.nombre },
    isBasedOn: n.fuentes.map((f) => f.url),
  };

  return (
    <article className="contenedor pagina estrecha noticia">
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li><Link href="/">Portada</Link></li>
          <li><Link href="/noticias">Noticias</Link></li>
        </ol>
      </nav>
      <header className="pagina-cabeza">
        <p className="noticia-meta">
          <span className="noticia-tipo" data-tipo={n.tipo}>{n.tipo === "oficial" ? "Fuente oficial" : "Resumen de prensa"}</span>
          <time dateTime={n.hecho ?? fecha}>{fechaLarga(n.hecho ?? fecha.slice(0, 10))}</time>
          {n.hecho && <span>Publicada aquí el <time dateTime={fecha}>{fechaLarga(fecha.slice(0, 10))}</time></span>}
        </p>
        <h1>{n.titulo}</h1>
        <p className="noticia-entradilla">{n.entradilla}</p>
      </header>

      <div className="noticia-cuerpo">
        {n.parrafos.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {n.relacionado && n.relacionado.length > 0 && (
        <ul className="lista-simple noticia-relacionado">
          {n.relacionado.map((r) => (
            <li key={r.ruta}><Link href={r.ruta}>{r.texto}</Link></li>
          ))}
        </ul>
      )}

      {partidos.length > 0 && (
        <p className="nota">
          Partidos mencionados:{" "}
          {partidos.map((p, i) => (
            <span key={p.slug}>
              {i > 0 && ", "}
              <Link href={`/partidos/${p.slug}`}>{p.siglas}</Link>
            </span>
          ))}
          .
        </p>
      )}

      <section className="bloque" aria-labelledby="t-fuentes">
        <h2 id="t-fuentes">Fuentes</h2>
        <ul className="lista-fuentes">
          {n.fuentes.map((f) => (
            <li key={f.url}>
              <a href={f.url} rel="noopener nofollow" target="_blank">
                {f.medio}: {f.titulo}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <aside className="aviso-ia" aria-label="Cómo se ha hecho esta noticia">
        <p>
          <strong>Noticia redactada con inteligencia artificial</strong> (Claude, de Anthropic) a partir de las fuentes enlazadas arriba.
          {n.hecho && ` Es una noticia de archivo: cuenta algo que pasó el ${fechaLarga(n.hecho)} y la publicamos el ${fechaLarga(fecha.slice(0, 10))}.`}
          {n.revisada
            ? " Una persona de la redacción la revisó antes de publicarla."
            : n.tipo === "oficial"
              ? " Procede de una fuente oficial."
              : " Se basa en lo publicado por los medios enlazados."}{" "}
          Puede contener errores: ante cualquier duda, manda lo que diga la fuente original.{" "}
          <Link href="/rectificar">Avísanos si ves un error</Link>.
        </p>
      </aside>

      {otras.length > 0 && (
        <section className="bloque" aria-labelledby="t-otras">
          <h2 id="t-otras">Sigue leyendo</h2>
          <ul className="lista-simple">
            {otras.map((o) => (
              <li key={o.slug}><Link href={`/noticias/${o.slug}`}>{o.titulo}</Link> <span className="nota">{fechaLarga(diaNoticia(o))}</span></li>
            ))}
          </ul>
        </section>
      )}

      <Anuncio hueco="articulo" />
      <Opinion hilo={n.slug} ruta={`/noticias/${n.slug}`} pregunta="¿Qué te parece esta noticia?" />
      <Comentarios hilo={n.slug} ruta={`/noticias/${n.slug}`} />

      <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c") }} />
    </article>
  );
}
