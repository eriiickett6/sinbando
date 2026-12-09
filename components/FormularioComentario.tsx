"use client";

import { useActionState } from "react";
import { comentar, type EstadoComentario } from "@/app/(web)/noticias/[slug]/acciones";

const inicial: EstadoComentario = { ok: false, mensaje: "" };

export function FormularioComentario({ noticia, respuestaA }: { noticia: string; respuestaA?: string }) {
  const [estado, accion, enviando] = useActionState(comentar, inicial);
  return (
    <form key={estado.ok ? estado.intento : 0} action={accion} className="formulario formulario-comentario">
      {estado.mensaje && (
        <p className={`mensaje ${estado.ok ? "mensaje-ok" : "mensaje-error"}`} role={estado.ok ? "status" : "alert"}>
          {estado.mensaje}
        </p>
      )}
      <input type="hidden" name="noticia" value={noticia} />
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
