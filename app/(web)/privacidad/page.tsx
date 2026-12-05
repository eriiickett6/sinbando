import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidad", robots: { index: false } };

export default function Privacidad() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Privacidad</h1>
      <p>Esta web no usa cookies de seguimiento ni herramientas de analítica de terceros.</p>
      <h2>Formulario de rectificación</h2>
      <p>
        Guardamos tu nombre, tu correo y tu mensaje solo para responder a tu petición. De tu dirección IP guardamos una
        huella cifrada que no permite recuperarla, para frenar envíos abusivos. Puedes pedir que borremos tus datos
        escribiendo a {SITE.correo}.
      </p>
      <p>
        Pendiente de revisión por un abogado: responsable del tratamiento, base legal, plazos de conservación y
        encargados (proveedor de hosting y Supabase).
      </p>
    </div>
  );
}
