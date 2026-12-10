"use client";

import Link from "next/link";
import { useActionState } from "react";
import { apuntarBoletin, type EstadoForm } from "@/app/(web)/participar/acciones";

const inicial: EstadoForm = { ok: false, mensaje: "" };

/** Alta en el boletín semanal. */
export function Boletin({ variante = "bloque" }: { variante?: "bloque" | "pie" }) {
  const [estado, accion, enviando] = useActionState(apuntarBoletin, inicial);
  return (
    <form action={accion} className="boletin" data-variante={variante}>
      <div className="boletin-texto">
        <h2>El resumen de la semana</h2>
        <p>Cada viernes: lo que se ha votado, los casos que se han movido y lo que viene. Gratis, sin opinión, se borra con un clic.</p>
      </div>
      {estado.ok ? (
        <p className="mensaje mensaje-ok" role="status">{estado.mensaje}</p>
      ) : (
        <div className="boletin-campos">
          <label className="visualmente-oculto" htmlFor={`bol-${variante}`}>Tu email</label>
          <input id={`bol-${variante}`} name="email" type="email" placeholder="tu@email.com" required autoComplete="email" />
          <button className="boton" type="submit" disabled={enviando}>{enviando ? "Apuntando…" : "Apuntarme"}</button>
          <label className="boletin-acepto">
            <input type="checkbox" name="acepto" value="si" required /> Acepto la <Link href="/privacidad">política de privacidad</Link>
          </label>
          {estado.mensaje && <p className="mensaje mensaje-error" role="alert">{estado.mensaje}</p>}
        </div>
      )}
    </form>
  );
}
