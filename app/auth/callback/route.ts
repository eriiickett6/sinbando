import { NextResponse, type NextRequest } from "next/server";
import { clienteServicio, clienteSesion } from "@/lib/sesion";
import { SITE } from "@/lib/site";

// Aquí llega el enlace del email de acceso. Se cambia el código por una sesión y se vuelve a la página.
export async function GET(request: NextRequest) {
  const codigo = request.nextUrl.searchParams.get("code");
  const v = request.nextUrl.searchParams.get("volver") ?? "";
  const volver = /^\/[a-z0-9/-]*$/i.test(v) ? v : "/noticias";
  const sb = await clienteSesion();
  if (codigo && sb) {
    const { error } = await sb.auth.exchangeCodeForSession(codigo);
    if (!error) {
      // Si ya tiene nombre público, vuelve directamente a la noticia; si no, primero lo elige.
      const { data } = await sb.auth.getUser();
      const perfil = data.user ? (await clienteServicio()?.from("perfiles").select("alias").eq("user_id", data.user.id).maybeSingle())?.data : null;
      return NextResponse.redirect(perfil?.alias ? `${SITE.url}${volver}` : `${SITE.url}/cuenta?volver=${encodeURIComponent(volver)}`);
    }
  }
  return NextResponse.redirect(`${SITE.url}/cuenta?error=1`);
}
