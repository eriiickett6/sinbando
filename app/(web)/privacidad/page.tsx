import type { Metadata } from "next";
import { ADSENSE_CLIENT, TITULAR } from "@/lib/monetizacion";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidad", robots: { index: false } };

export default function Privacidad() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Privacidad</h1>
      {ADSENSE_CLIENT ? (
        <>
          <p>No usamos herramientas de analítica de terceros. Sí mostramos anuncios de Google.</p>
          <h2>Publicidad de Google</h2>
          <p>
            Google y sus socios pueden usar cookies para elegir y medir los anuncios. Antes de hacerlo te piden permiso en un aviso, donde
            puedes aceptar, rechazar o elegir. Puedes cambiar de idea en{" "}
            <a href="https://myadcenter.google.com" rel="noopener" target="_blank">tu centro de anuncios de Google</a> y leer{" "}
            <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">cómo usa Google los datos</a>.
          </p>
        </>
      ) : (
        <p>Esta web no usa cookies de seguimiento ni herramientas de analítica de terceros.</p>
      )}
      <p>
        En los anuncios vendidos directamente por nosotros solo contamos cuántos clics tiene cada uno al día, sin guardar quién los hace.
      </p>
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
      <h2>Tus opiniones y el foro</h2>
      <p>
        Lo que votas en «¿Qué opinas?» y lo que escribes puede mostrar tus ideas políticas, que la ley protege de forma especial. Tu voto
        se guarda unido a tu cuenta para que puedas cambiarlo, pero en la web solo se ve el total. No lo cedemos a nadie ni lo usamos para
        publicidad. Puedes pedir que lo borremos cuando quieras.
      </p>
      <h2>Boletín</h2>
      <p>Si te apuntas, guardamos solo tu email para mandarte el resumen semanal. Te puedes dar de baja escribiendo a {SITE.correo}.</p>
      <h2>Noticias hechas con IA</h2>
      <p>
        Las noticias de la sección Noticias las redacta una IA a partir de fuentes públicas enlazadas en cada una. Las de fuentes
        oficiales se publican solas; las basadas en prensa las revisa una persona antes de publicarse.
      </p>
      <h2>Datos técnicos</h2>
      <p>
        El servidor anota durante un tiempo limitado las visitas, con la dirección IP, para detectar ataques y errores. No usamos esos
        datos para saber quién eres.
      </p>
      <h2>Quién responde de tus datos y tus derechos</h2>
      <p>
        {TITULAR ? `El responsable es ${TITULAR.nombre} (${TITULAR.nif}), ${TITULAR.domicilio}. ` : ""}
        Para ver, corregir o borrar tus datos, u oponerte a que los usemos, escribe a {SITE.correo}. Si crees que no te hemos atendido
        bien, puedes reclamar ante la <a href="https://www.aepd.es" rel="noopener" target="_blank">Agencia Española de Protección de Datos</a>.
      </p>
    </div>
  );
}
