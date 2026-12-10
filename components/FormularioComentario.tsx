"use client";

import { useActionState } from "react";
import { comentar, type EstadoForm } from "@/app/(web)/participar/acciones";

const inicial: EstadoForm = { ok: false, mensaje: "" };

export function FormularioComentario({ hilo, respuestaA }: { hilo: string; respuestaA?: string }) {
  const [estado, accion, enviando] = useActionState(comentar, inicial);
  return (
    <form key={estado.ok ? estado.intento : 0} action={accion} className="formulario formulario-comentario">
      {estado.mensaje && (
        <p className={`mensaje ${estado.ok ? "mensaje-ok" : "mensaje-error"}`} role={estado.ok ? "status" : "alert"}>
          {estado.mensaje}
        </p>
      )}
      <input type="hidden" name="hilo" value={hilo} />
      <input type="hidden" name="respuesta_a" value={respuestaA ?? ""} />
      <label>
        {respuestaA ? "Tu respuesta" : "Tu comentario"}
        <textarea name="texto" rows={respuestaA ? 3 : 4} maxLength={1500} required />
      </label>
      <button className="boton" type="submit" disabled={enviando}>
        {enviando ? "Publicando…" : respuestaA ? "Responder" : "Publicar comentario"}
      </button>
    </form>
  );
}
