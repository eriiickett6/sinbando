"use client";

import { useActionState } from "react";
import { enviarRectificacion, type EstadoFormulario } from "./acciones";

const inicial: EstadoFormulario = { ok: false, mensaje: "" };

export function Formulario({ casos, casoInicial }: { casos: { slug: string; titulo: string }[]; casoInicial: string }) {
  const [estado, accion, enviando] = useActionState(enviarRectificacion, inicial);
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};
  const desc = (campo: keyof typeof e) => (e[campo] ? `err-${campo}` : undefined);

  if (estado.ok) {
    return (
      <p className="mensaje mensaje-ok" role="status">
        {estado.mensaje}
      </p>
    );
  }

  return (
    <form key={estado.intento ?? 0} className="formulario" action={accion} noValidate>
      {estado.mensaje && (
        <p className="mensaje mensaje-error" role="alert">
          {estado.mensaje}
        </p>
      )}

      <label>
        Caso
        <select name="caso" defaultValue={v.caso ?? casoInicial} aria-invalid={Boolean(e.caso)} aria-describedby={desc("caso")}>
          <option value="">Otro o general</option>
          {casos.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.titulo}
            </option>
          ))}
        </select>
        {e.caso && <span id="err-caso" className="error-campo">{e.caso}</span>}
      </label>

      <label>
        Nombre y apellidos
        <input name="nombre" autoComplete="name" required maxLength={120} aria-invalid={Boolean(e.nombre)} aria-describedby={desc("nombre")} defaultValue={v.nombre} />
        {e.nombre && <span id="err-nombre" className="error-campo">{e.nombre}</span>}
      </label>

      <label>
        Correo
        <input name="correo" type="email" autoComplete="email" required maxLength={200} aria-invalid={Boolean(e.correo)} aria-describedby={desc("correo")} defaultValue={v.correo} />
        {e.correo && <span id="err-correo" className="error-campo">{e.correo}</span>}
      </label>

      <label>
        A quién representas <span className="ayuda">(opcional: a ti mismo, a un partido, a una empresa...)</span>
        <input name="representa" maxLength={200} defaultValue={v.representa} />
      </label>

      <label>
        Qué dato es incorrecto y por qué
        <textarea name="mensaje" required minLength={20} maxLength={5000} aria-invalid={Boolean(e.mensaje)} aria-describedby={desc("mensaje")} defaultValue={v.mensaje} />
        {e.mensaje && <span id="err-mensaje" className="error-campo">{e.mensaje}</span>}
      </label>

      <label>
        Enlace al documento que lo demuestra <span className="ayuda">(opcional)</span>
        <input name="enlace" type="url" inputMode="url" placeholder="https://" maxLength={500} aria-invalid={Boolean(e.enlace)} aria-describedby={desc("enlace")} defaultValue={v.enlace} />
        {e.enlace && <span id="err-enlace" className="error-campo">{e.enlace}</span>}
      </label>

      <div className="campo-trampa" aria-hidden="true">
        <label>
          No rellenes este campo
          <input name="web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <button className="boton" type="submit" disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar rectificación"}
        </button>
      </div>
    </form>
  );
}
