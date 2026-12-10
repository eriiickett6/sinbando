"use client";

import { useActionState } from "react";
import { crearHilo, type EstadoForm } from "@/app/(web)/participar/acciones";

const inicial: EstadoForm = { ok: false, mensaje: "" };

export function FormularioHilo({ categorias, categoria }: { categorias: { slug: string; nombre: string }[]; categoria?: string }) {
  const [estado, accion, enviando] = useActionState(crearHilo, inicial);
  return (
    <form action={accion} className="formulario">
      {estado.mensaje && (
        <p className={`mensaje ${estado.ok ? "mensaje-ok" : "mensaje-error"}`} role={estado.ok ? "status" : "alert"}>
          {estado.mensaje}
        </p>
      )}
      <label>
        Sección
        <select name="categoria" defaultValue={categorias.some((c) => c.slug === categoria) ? categoria : "actualidad"}>
          {categorias.map((c) => (
            <option key={c.slug} value={c.slug}>{c.nombre}</option>
          ))}
        </select>
      </label>
      <label>
        Título
        <input name="titulo" required minLength={10} maxLength={140} />
      </label>
      <label>
        Texto
        <textarea name="texto" rows={8} required minLength={20} maxLength={5000} />
      </label>
      <button className="boton" type="submit" disabled={enviando}>
        {enviando ? "Publicando…" : "Publicar tema"}
      </button>
    </form>
  );
}
