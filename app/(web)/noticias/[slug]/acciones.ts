"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { permitir } from "@/lib/limite";
import { revisarComentario } from "@/lib/moderacion";
import { noticia } from "@/lib/noticias";
import { clienteServicio, usuarioActual } from "@/lib/sesion";

export type EstadoComentario = { ok: boolean; mensaje: string; intento?: number };

const esquema = z.object({
  noticia: z.string().regex(/^[a-z0-9-]{3,100}$/),
  texto: z.string().trim().min(2, "Escribe algo.").max(1500, "Máximo 1.500 caracteres."),
  respuesta_a: z.union([z.uuid(), z.literal("")]).optional(),
});

export async function comentar(prev: EstadoComentario, datos: FormData): Promise<EstadoComentario> {
  const intento = (prev.intento ?? 0) + 1;
  const usuario = await usuarioActual();
  if (!usuario) return { ok: false, mensaje: "Tienes que entrar con tu cuenta para comentar.", intento };
  if (!usuario.alias) return { ok: false, mensaje: "Elige antes un nombre público en tu cuenta.", intento };

  const p = esquema.safeParse({
    noticia: datos.get("noticia"),
    texto: datos.get("texto"),
    respuesta_a: datos.get("respuesta_a") ?? "",
  });
  if (!p.success) return { ok: false, mensaje: p.error.issues[0]?.message ?? "Revisa el comentario.", intento };
  const n = noticia(p.data.noticia);
  if (!n || n.estado !== "publicada") return { ok: false, mensaje: "Esta noticia no admite comentarios.", intento };
  if (!permitir(`com:${usuario.id}`, 5, 10 * 60 * 1000)) {
    return { ok: false, mensaje: "Has comentado varias veces seguidas. Espera unos minutos.", intento };
  }

  const sb = clienteServicio();
  if (!sb) return { ok: false, mensaje: "Los comentarios no están activados todavía.", intento };
  const { data: perfil } = await sb.from("perfiles").select("bloqueado").eq("user_id", usuario.id).maybeSingle();
  if (perfil?.bloqueado) return { ok: false, mensaje: "Tu cuenta no puede comentar.", intento };

  const veredicto = await revisarComentario(p.data.texto);
  const { error } = await sb.from("comentarios").insert({
    noticia: p.data.noticia,
    user_id: usuario.id,
    alias: usuario.alias,
    texto: p.data.texto,
    respuesta_a: p.data.respuesta_a || null,
    estado: veredicto.ok ? "visible" : "retenido",
    motivo: veredicto.ok ? null : veredicto.motivo,
  });
  if (error) return { ok: false, mensaje: "No se ha podido guardar. Inténtalo otra vez.", intento };
  revalidatePath(`/noticias/${p.data.noticia}`);
  return veredicto.ok
    ? { ok: true, mensaje: "Comentario publicado.", intento }
    : { ok: true, mensaje: "Tu comentario se revisará antes de publicarse, porque el filtro automático lo ha marcado.", intento };
}

export async function denunciar(datos: FormData) {
  const usuario = await usuarioActual();
  const id = String(datos.get("id") ?? "");
  const slug = String(datos.get("noticia") ?? "");
  const sb = clienteServicio();
  if (!usuario || !sb || !z.uuid().safeParse(id).success) return;
  if (!permitir(`den:${usuario.id}`, 10, 60 * 60 * 1000)) return;
  await sb.rpc("denunciar_comentario", { p_comentario: id, p_usuario: usuario.id });
  if (/^[a-z0-9-]{3,100}$/.test(slug)) revalidatePath(`/noticias/${slug}`);
}
