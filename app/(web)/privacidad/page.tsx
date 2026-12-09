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
      <h2>Cuentas y comentarios</h2>
      <p>
        Si creas una cuenta para comentar, guardamos tu email (para mandarte el enlace de acceso y no se muestra nunca), el nombre
        público que elijas y tus comentarios. Usamos una cookie técnica para mantener tu sesión abierta; no sirve para seguirte. Los
        comentarios pasan por un filtro automático que usa la API de Anthropic (Claude): se le envía solo el texto del comentario, sin
        tu email. Puedes pedir que borremos tu cuenta y tus comentarios escribiendo a {SITE.correo}.
      </p>
      <h2>Noticias hechas con IA</h2>
      <p>
        Las noticias de la sección Noticias las redacta una IA a partir de fuentes públicas enlazadas en cada una. Las de fuentes
        oficiales se publican solas; las basadas en prensa las revisa una persona antes de publicarse.
      </p>
      <p>
        Pendiente de revisión por un abogado: responsable del tratamiento, base legal, plazos de conservación y
        encargados (proveedor de hosting, Supabase y Anthropic).
      </p>
    </div>
  );
}
