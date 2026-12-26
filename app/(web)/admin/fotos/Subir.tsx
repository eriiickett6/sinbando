"use client";

import { startTransition, useActionState, useState } from "react";
import { LICENCIAS } from "@/lib/licencias";
import { subirImagen, type Resultado } from "./acciones";

const MAX = 55_000;

// Reduce la imagen en el propio móvil: así una foto de 8 MB sube en segundos y no choca con los límites del servidor
async function reducir(archivo: File, tipo: "fotos" | "logos") {
  const img = await createImageBitmap(archivo);
  const foto = tipo === "fotos";
  let ancho = foto ? 480 : Math.min(400, img.width);
  for (let i = 0; i < 6; i++) {
    const c = document.createElement("canvas");
    const lado = Math.min(img.width, img.height);
    c.width = Math.round(ancho);
    c.height = foto ? c.width : Math.max(1, Math.round((c.width * img.height) / img.width));
    const x = c.getContext("2d")!;
    // En las fotos verticales se conserva la parte de arriba, donde está la cara
    if (foto) x.drawImage(img, (img.width - lado) / 2, 0, lado, lado, 0, 0, c.width, c.height);
    else x.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, foto ? "image/jpeg" : "image/png", 0.85));
    if (b && b.size <= MAX) return { blob: b, vista: c.toDataURL(foto ? "image/jpeg" : "image/png") };
    ancho *= 0.75;
  }
  throw new Error("grande");
}

export function Subir({ tipo, slug }: { tipo: "fotos" | "logos"; slug: string }) {
  const [lista, setLista] = useState<{ blob: Blob; vista: string } | null>(null);
  const [aviso, setAviso] = useState("");
  const [r, enviar, enviando] = useActionState<Resultado, FormData>(async (previo, f) => {
    if (!lista) return { error: "Elige una imagen." };
    f.set("imagen", new File([lista.blob], "imagen"));
    return subirImagen(previo, f);
  }, {});

  if (r.ok) return <p className="mensaje" role="status">{r.ok}</p>;
  return (
    <form
      className="formulario"
      // Con onSubmit los campos no se vacían si hay un error
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(() => enviar(f));
      }}
    >
      <input type="hidden" name="tipo" value={tipo} />
      <input type="hidden" name="slug" value={slug} />
      <label>
        Imagen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const a = e.target.files?.[0];
            setLista(null);
            setAviso("");
            if (!a) return;
            try { setLista(await reducir(a, tipo)); } catch { setAviso("No se puede leer esa imagen. Prueba con un JPG, PNG o WebP."); }
          }}
        />
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {lista && <img className={tipo === "fotos" ? "vista-foto" : "vista-logo"} src={lista.vista} alt="Así quedará" />}
      {tipo === "fotos" ? (
        <>
          <label>Autor<input name="autor" maxLength={120} required placeholder="Como aparece en la página de la foto" /></label>
          <label>Licencia
            <select name="licencia" required defaultValue="">
              <option value="" disabled>Elige una</option>
              {Object.entries(LICENCIAS).map(([k, l]) => <option key={k} value={k}>{l.nombre}</option>)}
            </select>
          </label>
          <label>Enlace a la página de la foto<input name="url" type="url" maxLength={500} placeholder="https://commons.wikimedia.org/wiki/File:…" /></label>
          <p className="nota">Si pone NC (no comercial) o ND (sin cambios), no la uses: la web lleva anuncios y recorta las fotos.</p>
        </>
      ) : (
        <p className="nota">Usa el logo de la web oficial del partido, sin cambios.</p>
      )}
      {(aviso || r.error) && <p className="mensaje mensaje-error" role="alert">{aviso || r.error}</p>}
      <button className="boton" type="submit" disabled={!lista || enviando}>{enviando ? "Guardando…" : "Guardar"}</button>
    </form>
  );
}
