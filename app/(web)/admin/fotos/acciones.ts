"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { esAdmin } from "@/lib/admin";
import { borrarImagen, guardarImagen, partidosConLogo, personas } from "@/lib/imagenes";
import { LICENCIAS } from "@/lib/licencias";

export type Resultado = { ok?: string; error?: string };
const Tipo = z.enum(["fotos", "logos"]);
const existe = (tipo: "fotos" | "logos", slug: string) => (tipo === "fotos" ? personas() : partidosConLogo()).some((x) => x.slug === slug);

export async function subirImagen(_: Resultado, f: FormData): Promise<Resultado> {
  if (!(await esAdmin())) return { error: "La sesión ha caducado. Vuelve a entrar en /admin." };
  const tipo = Tipo.safeParse(f.get("tipo"));
  const slug = String(f.get("slug") ?? "");
  if (!tipo.success || !existe(tipo.data, slug)) return { error: "Esa ficha no existe." };
  const archivo = f.get("imagen");
  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Elige una imagen." };
  if (archivo.size > 60_000) return { error: "La imagen pesa demasiado." };
  let credito;
  if (tipo.data === "fotos") {
    const c = z.object({
      autor: z.string().trim().min(2, "Escribe el autor.").max(120),
      licencia: z.string().refine((l) => Object.hasOwn(LICENCIAS, l), "Elige la licencia."),
      url: z.string().trim().max(500).refine((u) => u === "" || (URL.canParse(u) && new URL(u).protocol === "https:"), "El enlace tiene que empezar por https://."),
    }).safeParse({ autor: f.get("autor") ?? "", licencia: f.get("licencia") ?? "", url: f.get("url") ?? "" });
    if (!c.success) return { error: c.error.issues[0].message };
    if (!c.data.url && c.data.licencia !== "permiso") return { error: "Pega el enlace a la página de la foto." };
    credito = { ...c.data, url: c.data.url || undefined };
  }
  try {
    await guardarImagen(tipo.data, slug, Buffer.from(await archivo.arrayBuffer()), credito);
  } catch {
    return { error: "No se puede leer esa imagen. Prueba con un JPG, PNG o WebP." };
  }
  revalidatePath("/", "layout");
  return { ok: "Guardada. Ya se ve en la web." };
}

export async function quitarImagen(f: FormData) {
  if (!(await esAdmin())) return;
  const tipo = Tipo.safeParse(f.get("tipo"));
  const slug = String(f.get("slug") ?? "");
  if (!tipo.success || !existe(tipo.data, slug)) return;
  borrarImagen(tipo.data, slug);
  revalidatePath("/", "layout");
}
