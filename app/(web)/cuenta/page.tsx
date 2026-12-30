import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clienteServicio, usuarioActual } from "@/lib/sesion";
import { salir } from "./acciones";
import { FormularioAlias, FormularioEntrar } from "./Formularios";

export const metadata: Metadata = { title: "Tu cuenta", robots: { index: false } };

export default async function PaginaCuenta({ searchParams }: { searchParams: Promise<{ volver?: string; error?: string }> }) {
  if (!clienteServicio()) notFound();
  const { volver: v, error } = await searchParams;
  const volver = typeof v === "string" && /^\/[a-z0-9/-]*$/i.test(v) ? v : "/noticias";
  const usuario = await usuarioActual();

  return (
    <div className="contenedor pagina estrecha">
      <header className="pagina-cabeza">
        <h1>Tu cuenta</h1>
        <p>Con una cuenta gratis puedes comentar, dar tu opinión en cada caso, votación, partido o ayuntamiento y escribir en el foro. Solo necesitas un email: te mandamos un enlace y entras sin contraseña.</p>
      </header>
      {error && (
        <p className="mensaje mensaje-error" role="alert">
          El enlace ha caducado o ya se usó. Pide uno nuevo.
        </p>
      )}
      {!usuario ? (
        <FormularioEntrar volver={volver} />
      ) : (
        <>
          <p>
            Has entrado como <strong>{usuario.email}</strong>.
          </p>
          <FormularioAlias volver={volver} actual={usuario.alias} />
          <form action={salir}>
            <button className="boton boton-fantasma" type="submit">
              Cerrar sesión
            </button>
          </form>
        </>
      )}
      <p className="nota">
        Al crear una cuenta aceptas las <Link href="/normas">normas de los comentarios</Link> y la <Link href="/privacidad">política de privacidad</Link>.
        Para borrar tu cuenta y tus comentarios, escríbenos.
      </p>
    </div>
  );
}
