import Link from "next/link";
import { denunciar } from "@/app/(web)/noticias/[slug]/acciones";
import { fechaLarga } from "@/lib/formato";
import { clienteServicio, usuarioActual } from "@/lib/sesion";
import { FormularioComentario } from "./FormularioComentario";

type Comentario = { id: string; alias: string; texto: string; respuesta_a: string | null; creado: string };

export async function Comentarios({ noticia }: { noticia: string }) {
  const sb = clienteServicio();
  if (!sb) {
    return (
      <section className="bloque comentarios" aria-labelledby="t-comentarios">
        <h2 id="t-comentarios">Comentarios</h2>
        <p className="nota">Los comentarios se activarán muy pronto.</p>
      </section>
    );
  }
  const [{ data }, usuario] = await Promise.all([
    sb.from("comentarios").select("id, alias, texto, respuesta_a, creado").eq("noticia", noticia).eq("estado", "visible").order("creado").limit(500),
    usuarioActual(),
  ]);
  const lista = (data ?? []) as Comentario[];
  const raiz = lista.filter((c) => !c.respuesta_a || !lista.some((x) => x.id === c.respuesta_a));
  const respuestas = (id: string) => lista.filter((c) => c.respuesta_a === id);

  const Uno = ({ c, nivel }: { c: Comentario; nivel: number }) => (
    <li className="comentario">
      <p className="comentario-meta">
        <strong>{c.alias}</strong> <time dateTime={c.creado}>{fechaLarga(c.creado.slice(0, 10))}</time>
      </p>
      <p className="comentario-texto">{c.texto}</p>
      {usuario?.alias && (
        <div className="comentario-acciones">
          {nivel === 0 && (
            <details>
              <summary>Responder</summary>
              <FormularioComentario noticia={noticia} respuestaA={c.id} />
            </details>
          )}
          <form action={denunciar}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="noticia" value={noticia} />
            <button type="submit" className="enlace-boton">Denunciar</button>
          </form>
        </div>
      )}
      {nivel === 0 && respuestas(c.id).length > 0 && (
        <ul className="respuestas">
          {respuestas(c.id).map((r) => (
            <Uno key={r.id} c={r} nivel={1} />
          ))}
        </ul>
      )}
    </li>
  );

  return (
    <section className="bloque comentarios" aria-labelledby="t-comentarios">
      <h2 id="t-comentarios">Comentarios ({lista.length})</h2>
      {usuario?.alias ? (
        <FormularioComentario noticia={noticia} />
      ) : usuario ? (
        <p className="nota">
          Para comentar, <Link href="/cuenta">elige tu nombre público</Link>.
        </p>
      ) : (
        <p className="nota">
          <Link href={`/cuenta?volver=/noticias/${noticia}`}>Entra con tu email</Link> para comentar. Es gratis y no necesitas contraseña.
        </p>
      )}
      {lista.length === 0 ? (
        <p className="nota">Todavía no hay comentarios.</p>
      ) : (
        <ul className="lista-comentarios">
          {raiz.map((c) => (
            <Uno key={c.id} c={c} nivel={0} />
          ))}
        </ul>
      )}
      <p className="nota">
        Critica lo que quieras, pero sin insultos, amenazas ni datos personales. <Link href="/normas">Normas de los comentarios</Link>.
      </p>
    </section>
  );
}
