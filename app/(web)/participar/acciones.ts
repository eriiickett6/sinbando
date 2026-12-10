"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATEGORIAS_FORO } from "@/lib/foro";
import { CLAVE, resolverHilo } from "@/lib/hilos";
import { permitir } from "@/lib/limite";
import { revisarComentario } from "@/lib/moderacion";
import { clienteServicio, usuarioActual } from "@/lib/sesion";

export type EstadoForm = { ok: boolean; mensaje: string; intento?: number };

async function autor(intento: number): Promise<{ id: string; alias: string } | EstadoForm> {
  const usuario = await usuarioActual();
  if (!usuario) return { ok: false, mensaje: "Tienes que entrar con tu cuenta.", intento };
  if (!usuario.alias) return { ok: false, mensaje: "Elige antes un nombre público en tu cuenta.", intento };
  const sb = clienteServicio();
  if (!sb) return { ok: false, mensaje: "La participación no está activada todavía.", intento };
  const { data: perfil } = await sb.from("perfiles").select("bloqueado").eq("user_id", usuario.id).maybeSingle();
  if (perfil?.bloqueado) return { ok: false, mensaje: "Tu cuenta no puede publicar.", intento };
  return { id: usuario.id, alias: usuario.alias };
}

const esquemaComentario = z.object({
  hilo: z.string().regex(CLAVE),
  texto: z.string().trim().min(2, "Escribe algo.").max(1500, "Máximo 1.500 caracteres."),
  respuesta_a: z.union([z.uuid(), z.literal("")]).optional(),
});

export async function comentar(prev: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const intento = (prev.intento ?? 0) + 1;
  const quien = await autor(intento);
  if ("mensaje" in quien) return quien;
  const p = esquemaComentario.safeParse({ hilo: datos.get("hilo"), texto: datos.get("texto"), respuesta_a: datos.get("respuesta_a") ?? "" });
  if (!p.success) return { ok: false, mensaje: p.error.issues[0]?.message ?? "Revisa el comentario.", intento };
  const hilo = await resolverHilo(p.data.hilo);
  if (!hilo) return { ok: false, mensaje: "Aquí no se puede comentar.", intento };
  if (!permitir(`com:${quien.id}`, 5, 10 * 60 * 1000)) return { ok: false, mensaje: "Has publicado varias veces seguidas. Espera unos minutos.", intento };

  const sb = clienteServicio()!;
  const veredicto = await revisarComentario(p.data.texto);
  const { error } = await sb.from("comentarios").insert({
    noticia: p.data.hilo,
    user_id: quien.id,
    alias: quien.alias,
    texto: p.data.texto,
    respuesta_a: p.data.respuesta_a || null,
    estado: veredicto.ok ? "visible" : "retenido",
    motivo: veredicto.ok ? null : veredicto.motivo,
  });
  if (error) return { ok: false, mensaje: "No se ha podido guardar. Inténtalo otra vez.", intento };
  if (p.data.hilo.startsWith("foro-") && veredicto.ok) await sb.rpc("foro_sumar_respuesta", { p_hilo: p.data.hilo.slice(5) });
  revalidatePath(hilo.ruta);
  return veredicto.ok
    ? { ok: true, mensaje: "Publicado.", intento }
    : { ok: true, mensaje: "Se revisará antes de publicarse, porque el filtro automático lo ha marcado.", intento };
}

export async function denunciar(datos: FormData) {
  const usuario = await usuarioActual();
  const id = String(datos.get("id") ?? "");
  const sb = clienteServicio();
  if (!usuario || !sb || !z.uuid().safeParse(id).success) return;
  if (!permitir(`den:${usuario.id}`, 10, 60 * 60 * 1000)) return;
  await sb.rpc("denunciar_comentario", { p_comentario: id, p_usuario: usuario.id });
  const hilo = await resolverHilo(String(datos.get("hilo") ?? ""));
  if (hilo) revalidatePath(hilo.ruta);
}

const VOTOS = ["a_favor", "en_contra", "neutral"] as const;

export async function opinar(datos: FormData) {
  const clave = String(datos.get("hilo") ?? "");
  const voto = String(datos.get("voto") ?? "");
  const hilo = await resolverHilo(clave);
  if (!hilo || !VOTOS.includes(voto as (typeof VOTOS)[number])) return;
  const usuario = await usuarioActual();
  if (!usuario) redirect(`/cuenta?volver=${encodeURIComponent(hilo.ruta)}`);
  const sb = clienteServicio();
  if (!sb || !permitir(`op:${usuario.id}`, 30, 10 * 60 * 1000)) return;
  await sb.from("opiniones").upsert({ clave, user_id: usuario.id, voto, creado: new Date().toISOString() }, { onConflict: "clave,user_id" });
  revalidatePath(hilo.ruta);
}

const esquemaHilo = z.object({
  categoria: z.enum(CATEGORIAS_FORO.map((c) => c.slug) as [string, ...string[]]),
  titulo: z.string().trim().min(10, "El título necesita al menos 10 caracteres.").max(140, "Máximo 140 caracteres."),
  texto: z.string().trim().min(20, "Explica un poco más (20 caracteres o más).").max(5000, "Máximo 5.000 caracteres."),
});

export async function crearHilo(prev: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const intento = (prev.intento ?? 0) + 1;
  const quien = await autor(intento);
  if ("mensaje" in quien) return quien;
  const p = esquemaHilo.safeParse({ categoria: datos.get("categoria"), titulo: datos.get("titulo"), texto: datos.get("texto") });
  if (!p.success) return { ok: false, mensaje: p.error.issues[0]?.message ?? "Revisa el tema.", intento };
  if (!permitir(`hilo:${quien.id}`, 3, 60 * 60 * 1000)) return { ok: false, mensaje: "Puedes abrir 3 temas por hora como máximo.", intento };
  const veredicto = await revisarComentario(`${p.data.titulo}\n\n${p.data.texto}`);
  const sb = clienteServicio()!;
  const { data, error } = await sb
    .from("foro_hilos")
    .insert({
      categoria: p.data.categoria,
      titulo: p.data.titulo,
      texto: p.data.texto,
      user_id: quien.id,
      alias: quien.alias,
      estado: veredicto.ok ? "visible" : "retenido",
      motivo: veredicto.ok ? null : veredicto.motivo,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, mensaje: "No se ha podido guardar. Inténtalo otra vez.", intento };
  revalidatePath("/foro");
  if (!veredicto.ok) return { ok: true, mensaje: "Tu tema se revisará antes de publicarse, porque el filtro automático lo ha marcado.", intento };
  redirect(`/foro/hilo/${data.id}`);
}

const esquemaBoletin = z.object({
  email: z.email("Ese email no parece válido.").max(200),
  acepto: z.literal("si", { message: "Tienes que aceptar la política de privacidad." }),
});

export async function apuntarBoletin(prev: EstadoForm, datos: FormData): Promise<EstadoForm> {
  const intento = (prev.intento ?? 0) + 1;
  const p = esquemaBoletin.safeParse({ email: String(datos.get("email") ?? "").trim().toLowerCase(), acepto: datos.get("acepto") });
  if (!p.success) return { ok: false, mensaje: p.error.issues[0]?.message ?? "Revisa el email.", intento };
  if (!permitir(`bol:${p.data.email}`, 3, 60 * 60 * 1000)) return { ok: false, mensaje: "Ya lo hemos recibido.", intento };
  const sb = clienteServicio();
  if (!sb) return { ok: false, mensaje: "El boletín se activará muy pronto.", intento };
  const { error } = await sb.from("boletin").upsert({ email: p.data.email }, { onConflict: "email", ignoreDuplicates: true });
  if (error) return { ok: false, mensaje: "No se ha podido guardar. Inténtalo otra vez.", intento };
  return { ok: true, mensaje: "Apuntado. Te llegará el resumen de la semana.", intento };
}
