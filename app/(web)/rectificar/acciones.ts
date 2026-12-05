"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { CASOS } from "@/lib/data/casos";
import { permitir } from "@/lib/limite";
import { supabase } from "@/lib/supabase";
import { SITE } from "@/lib/site";

export type EstadoFormulario = {
  ok: boolean;
  mensaje: string;
  errores?: Partial<Record<"nombre" | "correo" | "mensaje" | "enlace" | "caso", string>>;
  /** Lo que escribió la persona, para no perderlo si hay que corregir algo */
  valores?: Record<string, string>;
  intento?: number;
};

const slugs = new Set(CASOS.map((c) => c.slug));

const esquema = z.object({
  caso: z
    .string()
    .trim()
    .max(80)
    .refine((v) => v === "" || slugs.has(v), "Elige un caso de la lista."),
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(120, "El nombre es demasiado largo."),
  correo: z.email("Escribe un correo válido.").max(200),
  representa: z.string().trim().max(200).optional(),
  mensaje: z
    .string()
    .trim()
    .min(20, "Explica qué dato es incorrecto, en al menos 20 caracteres.")
    .max(5000, "El mensaje no puede pasar de 5.000 caracteres."),
  enlace: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https:\/\/[^\s<>"]+$/.test(v), "El enlace debe empezar por https://"),
});

export async function enviarRectificacion(_prev: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  // Campo trampa: las personas no lo ven; los robots lo rellenan.
  if (String(datos.get("web") ?? "") !== "") {
    return { ok: true, mensaje: "Hemos recibido tu petición." };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "desconocida";
  if (!permitir(`rect:${ip}`, 3, 60 * 60 * 1000)) {
    return { ok: false, mensaje: "Has enviado varias peticiones seguidas. Espera una hora o escríbenos por correo." };
  }

  const valores = {
    caso: String(datos.get("caso") ?? "").slice(0, 80),
    nombre: String(datos.get("nombre") ?? "").slice(0, 120),
    correo: String(datos.get("correo") ?? "").trim().slice(0, 200),
    representa: String(datos.get("representa") ?? "").slice(0, 200),
    mensaje: String(datos.get("mensaje") ?? "").slice(0, 5000),
    enlace: String(datos.get("enlace") ?? "").slice(0, 500),
  };
  const intento = (_prev.intento ?? 0) + 1;
  const leido = esquema.safeParse(valores);

  if (!leido.success) {
    const errores: EstadoFormulario["errores"] = {};
    for (const issue of leido.error.issues) {
      const campo = issue.path[0] as keyof NonNullable<EstadoFormulario["errores"]>;
      errores[campo] ??= issue.message;
    }
    return { ok: false, mensaje: "Revisa los campos marcados.", errores, valores, intento };
  }

  const db = supabase();
  if (!db) {
    return {
      ok: false,
      mensaje: `El formulario todavía no está conectado. Escríbenos a ${SITE.correo} y te responderemos.`,
      valores,
      intento,
    };
  }

  const sal = process.env.IP_HASH_SALT ?? "";
  const ipHash = createHash("sha256").update(sal + ip).digest("hex");
  const d = leido.data;

  const { error } = await db.from("rectificaciones").insert({
    caso_slug: d.caso || null,
    nombre: d.nombre,
    correo: d.correo,
    representa: d.representa || null,
    mensaje: d.mensaje,
    enlace_prueba: d.enlace || null,
    ip_hash: ipHash,
  });

  if (error) {
    console.error("rectificacion_insert", error.code);
    return { ok: false, mensaje: `No se ha podido guardar. Inténtalo de nuevo o escríbenos a ${SITE.correo}.`, valores, intento };
  }

  return { ok: true, mensaje: "Hemos recibido tu petición. Te responderemos por correo." };
}
