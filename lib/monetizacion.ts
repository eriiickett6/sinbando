import "server-only";

// Todo lo que da dinero se activa desde el .env del servidor, sin tocar código:
//   ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX   y   ADSENSE_SLOT_HORIZONTAL / ADSENSE_SLOT_LATERAL / ADSENSE_SLOT_ARTICULO
//   MIEMBROS_URL_MENSUAL / MIEMBROS_URL_ANUAL / MIEMBROS_URL_MECENAS  (enlaces de pago de Stripe, Ko-fi, etc.)
//   ADS_TXT_EXTRA (líneas de otras redes para /ads.txt, separadas por |)
//   Patrocinios vendidos a mano: datos/vivos/patrocinios.json (ver lib/patrocinios.ts)
//   PUBLICIDAD_CORREO (contacto para anunciantes)

// La ley (art. 10 LSSI) pide identificar al titular cuando la web gana dinero. Por eso, sin los tres datos TITULAR_* del .env
// no se activa nada de pago: ni anuncios, ni membresía, ni patrocinios. Puede ser una persona o una sociedad.
const dato = (v?: string) => (v ?? "").trim();
const t = { nombre: dato(process.env.TITULAR_NOMBRE), nif: dato(process.env.TITULAR_NIF), domicilio: dato(process.env.TITULAR_DOMICILIO) };
export const TITULAR = t.nombre && t.nif && t.domicilio ? t : null;

export const ADSENSE_CLIENT = TITULAR && /^ca-pub-\d{10,20}$/.test(process.env.ADSENSE_CLIENT ?? "") ? process.env.ADSENSE_CLIENT! : null;

export type HuecoAnuncio = "horizontal" | "lateral" | "articulo";
export function slotAnuncio(hueco: HuecoAnuncio): string | null {
  const v = process.env[`ADSENSE_SLOT_${hueco.toUpperCase()}`] ?? "";
  return /^\d{6,14}$/.test(v) ? v : null;
}

const url = (v?: string) => (TITULAR && v && /^https:\/\/[^\s"'<>]+$/.test(v) ? v : null);
export const PLANES = [
  { id: "mensual", nombre: "Miembro", precio: "3 € al mes", url: url(process.env.MIEMBROS_URL_MENSUAL), destacado: true },
  { id: "anual", nombre: "Miembro anual", precio: "30 € al año", url: url(process.env.MIEMBROS_URL_ANUAL), destacado: false },
  { id: "mecenas", nombre: "Mecenas", precio: "10 € al mes", url: url(process.env.MIEMBROS_URL_MECENAS), destacado: false },
];

export const PUBLICIDAD_CORREO = process.env.PUBLICIDAD_CORREO ?? "publicidad@sinbando.es";
