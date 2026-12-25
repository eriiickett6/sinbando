"use server";

import { headers } from "next/headers";
import { ipDe } from "@/lib/ip";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { abrirSesionAdmin, cerrarSesionAdmin, claveCorrecta, esAdmin, ipPermitida } from "@/lib/admin";
import { permitir } from "@/lib/limite";
import { cambiarEstado, noticia } from "@/lib/noticias";
import { clienteServicio } from "@/lib/sesion";

export async function entrar(_prev: string, datos: FormData): Promise<string> {
  const h = await headers();
  const ip = ipDe(h);
  if (!permitir(`admin:${ip}`, 5, 15 * 60 * 1000)) return "Demasiados intentos. Espera 15 minutos.";
  if (!permitir("admin:todos", 30, 60 * 60 * 1000)) return "Demasiados intentos. Espera una hora.";
  if (!(await ipPermitida())) return "Desde esta conexión no se puede entrar.";
  if (!claveCorrecta(String(datos.get("clave") ?? ""))) return "Clave incorrecta.";
  await abrirSesionAdmin();
  redirect("/admin");
}

export async function salirAdmin() {
  await cerrarSesionAdmin();
  redirect("/");
}

const slugValido = z.string().regex(/^[a-z0-9-]{3,100}$/);

export async function decidirNoticia(datos: FormData) {
  if (!(await esAdmin())) return;
  const slug = slugValido.safeParse(datos.get("slug"));
  const decision = String(datos.get("decision"));
  if (!slug.success || !noticia(slug.data)) return;
  const titulo = String(datos.get("titulo") ?? "").trim().slice(0, 140);
  if (decision === "publicar") cambiarEstado(slug.data, "publicada", titulo.length >= 10 ? { titulo } : undefined);
  if (decision === "descartar" || decision === "retirar") cambiarEstado(slug.data, "descartada");
  revalidatePath("/noticias");
  revalidatePath("/admin");
}

export async function decidirComentario(datos: FormData) {
  if (!(await esAdmin())) return;
  const sb = clienteServicio();
  const id = z.uuid().safeParse(datos.get("id"));
  const decision = String(datos.get("decision"));
  if (!sb || !id.success) return;
  if (decision === "mostrar") await sb.from("comentarios").update({ estado: "visible", motivo: null, denuncias: 0 }).eq("id", id.data);
  if (decision === "borrar") await sb.from("comentarios").update({ estado: "borrado" }).eq("id", id.data);
  if (decision === "bloquear") {
    const { data } = await sb.from("comentarios").select("user_id").eq("id", id.data).maybeSingle();
    if (data) {
      await sb.from("perfiles").update({ bloqueado: true }).eq("user_id", data.user_id);
      await sb.from("comentarios").update({ estado: "borrado" }).eq("user_id", data.user_id).neq("estado", "borrado");
    }
  }
  revalidatePath("/admin");
}

export async function decidirHilo(datos: FormData) {
  if (!(await esAdmin())) return;
  const sb = clienteServicio();
  const id = z.uuid().safeParse(datos.get("id"));
  const decision = String(datos.get("decision"));
  if (!sb || !id.success) return;
  if (decision === "mostrar") await sb.from("foro_hilos").update({ estado: "visible", motivo: null }).eq("id", id.data);
  if (decision === "borrar") await sb.from("foro_hilos").update({ estado: "borrado" }).eq("id", id.data);
  revalidatePath("/admin");
  revalidatePath("/foro");
}
