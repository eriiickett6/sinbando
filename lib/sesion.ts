import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// Cuentas de usuario para comentar (Supabase Auth, acceso con enlace por email).
// Las cookies de sesión son httpOnly: el navegador no habla nunca directamente con Supabase.
export async function clienteSesion(): Promise<SupabaseClient | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const almacen = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) {
            almacen.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
          }
        } catch {
          // En una página (no en una acción) no se pueden escribir cookies; no pasa nada.
        }
      },
    },
  });
}

/** Cliente con la clave de servicio: solo en el servidor, para escribir comentarios ya revisados. */
let servicio: SupabaseClient | null = null;
export function clienteServicio(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  servicio ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return servicio;
}

export interface Usuario {
  id: string;
  email: string;
  alias: string | null;
}

export async function usuarioActual(): Promise<Usuario | null> {
  const sb = await clienteSesion();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const s = clienteServicio();
  const perfil = s ? (await s.from("perfiles").select("alias").eq("user_id", data.user.id).maybeSingle()).data : null;
  return { id: data.user.id, email: data.user.email ?? "", alias: perfil?.alias ?? null };
}
