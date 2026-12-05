import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso legal", robots: { index: false } };

export default function AvisoLegal() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Aviso legal</h1>
      <p>
        Pendiente de revisión por un abogado antes de publicar la web. Debe incluir el titular de la web (nombre o razón
        social, NIF y domicilio), el correo de contacto ({SITE.correo}), las condiciones de uso, la propiedad intelectual
        de los contenidos y el procedimiento de rectificación según la Ley Orgánica 2/1984.
      </p>
    </div>
  );
}
