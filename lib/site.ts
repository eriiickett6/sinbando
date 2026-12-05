export const SITE = {
  nombre: "Sin Bando",
  lema: "Lo bueno y lo malo de todos. Con papeles.",
  descripcion:
    "Casos de corrupción, deuda y pactos de todos los partidos, cada dato con su sentencia o documento oficial y su estado judicial.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  correo: "redaccion@sinbando.es",
};
