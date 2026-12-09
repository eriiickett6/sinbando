"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { permitir } from "@/lib/limite";
import { clienteServicio, clienteSesion, usuarioActual } from "@/lib/sesion";
import { SITE } from "@/lib/site";

export type EstadoCuenta = { ok: boolean; mensaje: string };

const volverSeguro = (v: unknown) => (typeof v === "string" && /^\/[a-z0-9/-]*$/i.test(v) ? v : "/noticias");

export async function pedirEnlace(_prev: EstadoCuenta, datos: FormData): Promise<EstadoCuenta> {
  if (String(datos.get("web") ?? "") !== "") return { ok: true, mensaje: "Revisa tu correo." };
  const correo = z.email().max(200).safeParse(String(datos.get("correo") ?? "").trim().toLowerCase());
  if (!correo.success) return { ok: false, mensaje: "Escribe un correo válido." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconocida";
  if (!permitir(`login:${ip}`, 5, 60 * 60 * 1000) || !permitir(`login:${correo.data}`, 3, 60 * 60 * 1000)) {
    return { ok: false, mensaje: "Has pedido varios enlaces seguidos. Espera un rato." };
  }
  const sb = await clienteSesion();
  if (!sb) return { ok: false, mensaje: "Las cuentas no están activadas todavía." };
  const volver = volverSeguro(datos.get("volver"));
  const { error } = await sb.auth.signInWithOtp({
    email: correo.data,
    options: { emailRedirectTo: `${SITE.url}/auth/callback?volver=${encodeURIComponent(volver)}` },
  });
  if (error) return { ok: false, mensaje: "No se ha podido enviar el correo. Inténtalo dentro de un rato." };
  return { ok: true, mensaje: `Te hemos enviado un enlace a ${correo.data}. Ábrelo en este mismo navegador para entrar.` };
}

export async function guardarAlias(_prev: EstadoCuenta, datos: FormData): Promise<EstadoCuenta> {
  const usuario = await usuarioActual();
  if (!usuario) return { ok: false, mensaje: "Tu sesión ha caducado. Vuelve a entrar." };
  const alias = z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_.-]{3,30}$/, "De 3 a 30 letras o números, sin espacios.")
    .safeParse(datos.get("alias"));
  if (!alias.success) return { ok: false, mensaje: alias.error.issues[0]?.message ?? "Nombre no válido." };
  if (/admin|sinbando|redacci[oó]n|moderador/i.test(alias.data)) return { ok: false, mensaje: "Ese nombre no está permitido." };
  const sb = clienteServicio();
  if (!sb) return { ok: false, mensaje: "Las cuentas no están activadas todavía." };
  const { error } = await sb.from("perfiles").upsert({ user_id: usuario.id, alias: alias.data }, { onConflict: "user_id" });
  if (error) return { ok: false, mensaje: error.code === "23505" ? "Ese nombre ya lo usa otra persona." : "No se ha podido guardar." };
  const volver = volverSeguro(datos.get("volver"));
  redirect(volver);
}

export async function salir() {
  const sb = await clienteSesion();
  await sb?.auth.signOut();
  redirect("/noticias");
}
