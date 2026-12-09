"use client";

import { useActionState } from "react";
import { guardarAlias, pedirEnlace, type EstadoCuenta } from "./acciones";

const inicial: EstadoCuenta = { ok: false, mensaje: "" };

function Mensaje({ e }: { e: EstadoCuenta }) {
  if (!e.mensaje) return null;
  return (
    <p className={`mensaje ${e.ok ? "mensaje-ok" : "mensaje-error"}`} role={e.ok ? "status" : "alert"}>
      {e.mensaje}
    </p>
  );
}

export function FormularioEntrar({ volver }: { volver: string }) {
  const [e, accion, enviando] = useActionState(pedirEnlace, inicial);
  if (e.ok) return <Mensaje e={e} />;
  return (
    <form action={accion} className="formulario">
      <Mensaje e={e} />
      <input type="hidden" name="volver" value={volver} />
      <label className="campo-trampa" aria-hidden="true">
        Web
        <input name="web" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Tu email
        <input type="email" name="correo" required autoComplete="email" />
      </label>
      <button className="boton" type="submit" disabled={enviando}>
        {enviando ? "Enviando…" : "Enviarme el enlace para entrar"}
      </button>
    </form>
  );
}

export function FormularioAlias({ volver, actual }: { volver: string; actual: string | null }) {
  const [e, accion, enviando] = useActionState(guardarAlias, inicial);
  return (
    <form action={accion} className="formulario">
      <Mensaje e={e} />
      <input type="hidden" name="volver" value={volver} />
      <label>
        Nombre público
        <span className="ayuda">Es lo que verán los demás junto a tus comentarios. Tu email no se muestra nunca.</span>
        <input name="alias" defaultValue={actual ?? ""} required minLength={3} maxLength={30} pattern="[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_.\-]{3,30}" />
      </label>
      <button className="boton" type="submit" disabled={enviando}>
        Guardar
      </button>
    </form>
  );
}
