"use client";

import { useActionState } from "react";
import { entrar } from "./acciones";

export function Entrar() {
  const [error, accion, enviando] = useActionState(entrar, "");
  return (
    <form action={accion} className="formulario">
      {error && (
        <p className="mensaje mensaje-error" role="alert">
          {error}
        </p>
      )}
      <label>
        Clave de administración
        <input type="password" name="clave" required autoComplete="current-password" />
      </label>
      <button className="boton" type="submit" disabled={enviando}>
        Entrar
      </button>
    </form>
  );
}
