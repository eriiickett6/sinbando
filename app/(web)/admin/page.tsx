import type { Metadata } from "next";
import Link from "next/link";
import { clicsPorPatrocinio, patrocinios } from "@/lib/patrocinios";
import { claveConfigurada, esAdmin } from "@/lib/admin";
import { fechaLarga } from "@/lib/formato";
import { gastoNoticias, todasLasNoticias } from "@/lib/noticias";
import { clienteServicio } from "@/lib/sesion";
import { decidirComentario, decidirHilo, decidirNoticia, salirAdmin } from "./acciones";
import { Entrar } from "./Entrar";

export const metadata: Metadata = { title: "Administración", robots: { index: false, follow: false } };

type Retenido = { id: string; noticia: string; alias: string; texto: string; motivo: string | null; denuncias: number; creado: string };

export default async function PaginaAdmin() {
  if (!claveConfigurada()) {
    return (
      <div className="contenedor pagina estrecha">
        <h1>Administración</h1>
        <p>Falta poner ADMIN_CLAVE (12 caracteres o más) en el .env del servidor.</p>
      </div>
    );
  }
  if (!(await esAdmin())) {
    return (
      <div className="contenedor pagina estrecha">
        <h1>Administración</h1>
        <Entrar />
      </div>
    );
  }

  const noticias = todasLasNoticias();
  const pendientes = noticias.filter((n) => n.estado === "pendiente");
  const publicadas = noticias.filter((n) => n.estado === "publicada").slice(0, 15);
  const gasto = gastoNoticias();
  const sb = clienteServicio();
  const retenidos = sb
    ? (((await sb.from("comentarios").select("id, noticia, alias, texto, motivo, denuncias, creado").eq("estado", "retenido").order("creado", { ascending: false }).limit(100)).data ?? []) as Retenido[])
    : [];

  const hilosRetenidos = sb
    ? (((await sb.from("foro_hilos").select("id, titulo, texto, alias, motivo, creado").eq("estado", "retenido").order("creado", { ascending: false }).limit(50)).data ?? []) as { id: string; titulo: string; texto: string; alias: string; motivo: string | null; creado: string }[])
    : [];
  const suscriptores = sb ? ((await sb.from("boletin").select("email", { count: "exact", head: true })).count ?? 0) : 0;

  return (
    <div className="contenedor pagina estrecha admin">
      <header className="pagina-cabeza">
        <h1>Administración</h1>
        <p>
          Gasto de IA este mes: <strong>{gasto ? `${gasto.usd.toFixed(2)} $` : "0 $"}</strong>
          {gasto ? ` en ${gasto.llamadas} llamadas` : ""} (límite {process.env.NOTICIAS_GASTO_MAX_MES ?? 20} $).
        </p>
        <p><Link className="boton" href="/admin/fotos">Fotos y logos</Link></p>
        <form action={salirAdmin}>
          <button className="boton boton-fantasma" type="submit">Salir</button>
        </form>
      </header>

      <section className="bloque" aria-labelledby="t-pend">
        <h2 id="t-pend">Noticias por aprobar ({pendientes.length})</h2>
        {pendientes.length === 0 && <p className="nota">No hay nada pendiente.</p>}
        {pendientes.map((n) => (
          <article key={n.slug} className="admin-tarjeta">
            <p className="noticia-meta">
              <span className="noticia-tipo" data-tipo={n.tipo}>{n.tipo === "oficial" ? "Oficial" : "Prensa"}</span>
              <time dateTime={n.creada}>{fechaLarga(n.creada.slice(0, 10))}</time>
            </p>
            {n.motivoRevision && <p className="mensaje mensaje-error">La IA pide revisarla: {n.motivoRevision}</p>}
            <form action={decidirNoticia} className="formulario">
              <input type="hidden" name="slug" value={n.slug} />
              <label>
                Titular
                <input name="titulo" defaultValue={n.titulo} maxLength={140} />
              </label>
              <p><strong>{n.entradilla}</strong></p>
              {n.parrafos.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <ul className="lista-fuentes">
                {n.fuentes.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} target="_blank" rel="noopener nofollow">{f.medio}: {f.titulo}</a>
                  </li>
                ))}
              </ul>
              <div className="admin-botones">
                <button className="boton" type="submit" name="decision" value="publicar">Publicar</button>
                <button className="boton boton-fantasma" type="submit" name="decision" value="descartar">Descartar</button>
              </div>
            </form>
          </article>
        ))}
      </section>

      <section className="bloque" aria-labelledby="t-com">
        <h2 id="t-com">Comentarios retenidos ({retenidos.length})</h2>
        {!sb && <p className="nota">Los comentarios no están activados (falta SUPABASE_SERVICE_ROLE_KEY).</p>}
        {sb && retenidos.length === 0 && <p className="nota">No hay comentarios retenidos.</p>}
        {retenidos.map((c) => (
          <article key={c.id} className="admin-tarjeta">
            <p className="noticia-meta">
              <strong>{c.alias}</strong> en <code>{c.noticia}</code> · {c.motivo ?? ""}
              {c.denuncias ? ` · ${c.denuncias} denuncias` : ""}
            </p>
            <p>{c.texto}</p>
            <form action={decidirComentario} className="admin-botones">
              <input type="hidden" name="id" value={c.id} />
              <button className="boton" type="submit" name="decision" value="mostrar">Publicar</button>
              <button className="boton boton-fantasma" type="submit" name="decision" value="borrar">Borrar</button>
              <button className="boton boton-fantasma" type="submit" name="decision" value="bloquear">Borrar y bloquear al usuario</button>
            </form>
          </article>
        ))}
      </section>

      <section className="bloque" aria-labelledby="t-foro">
        <h2 id="t-foro">Temas del foro retenidos ({hilosRetenidos.length})</h2>
        {sb && hilosRetenidos.length === 0 && <p className="nota">No hay temas retenidos.</p>}
        {hilosRetenidos.map((h) => (
          <article key={h.id} className="admin-tarjeta">
            <p className="noticia-meta">
              <strong>{h.alias}</strong> · {h.motivo ?? ""}
            </p>
            <h3>{h.titulo}</h3>
            <p>{h.texto}</p>
            <form action={decidirHilo} className="admin-botones">
              <input type="hidden" name="id" value={h.id} />
              <button className="boton" type="submit" name="decision" value="mostrar">Publicar</button>
              <button className="boton boton-fantasma" type="submit" name="decision" value="borrar">Borrar</button>
            </form>
          </article>
        ))}
        <p className="nota">Suscriptores del boletín: {suscriptores}.</p>
      </section>

      <section className="bloque" aria-labelledby="t-patro">
        <h2 id="t-patro">Patrocinios</h2>
        {patrocinios().length === 0 ? (
          <p className="nota">No hay ninguno. Copia datos/ejemplo-patrocinios.json en datos/vivos/patrocinios.json y cámbialo.</p>
        ) : (
          <ul>{patrocinios().map((p) => <li key={p.id}><strong>{p.marca}</strong>: {p.titulo}. Del {p.desde} al {p.hasta}. Clics: {clicsPorPatrocinio()[p.id] ?? 0}</li>)}</ul>
        )}
      </section>

      <section className="bloque" aria-labelledby="t-pub">
        <h2 id="t-pub">Últimas publicadas</h2>
        <ul className="lista-simple">
          {publicadas.map((n) => (
            <li key={n.slug}>
              <Link href={`/noticias/${n.slug}`}>{n.titulo}</Link>
              <form action={decidirNoticia} className="en-linea">
                <input type="hidden" name="slug" value={n.slug} />
                <button className="enlace-boton" type="submit" name="decision" value="retirar">Retirar</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
