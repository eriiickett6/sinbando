import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { ipDe } from "./ip";

// Acceso al panel: una clave en .env (ADMIN_CLAVE). Al entrar se guarda una cookie firmada de 12 horas.
const COOKIE = "sb_admin";
const DURACION = 12 * 3600;

function firma(valor: string) {
  const clave = process.env.ADMIN_CLAVE ?? "";
  return createHmac("sha256", `sinbando-admin:${clave}`).update(valor).digest("hex");
}

export function claveConfigurada() {
  return (process.env.ADMIN_CLAVE ?? "").length >= 12;
}

export function claveCorrecta(intento: string) {
  const real = Buffer.from(process.env.ADMIN_CLAVE ?? "");
  const dada = Buffer.from(intento);
  return claveConfigurada() && real.length === dada.length && timingSafeEqual(real, dada);
}

export async function abrirSesionAdmin() {
  const caduca = String(Math.floor(Date.now() / 1000) + DURACION);
  (await cookies()).set(COOKIE, `${caduca}.${firma(caduca)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DURACION,
  });
}

export async function cerrarSesionAdmin() {
  (await cookies()).delete(COOKIE);
}

// Opcional: ADMIN_IPS=1.2.3.4,5.6.7.8 deja entrar al panel solo desde esas direcciones
export async function ipPermitida() {
  const lista = (process.env.ADMIN_IPS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  return lista.length === 0 || lista.includes(ipDe(await headers()));
}

export async function esAdmin() {
  if (!claveConfigurada() || !(await ipPermitida())) return false;
  const valor = (await cookies()).get(COOKIE)?.value ?? "";
  const [caduca, f] = valor.split(".");
  if (!caduca || !f || Number(caduca) < Date.now() / 1000) return false;
  const esperado = Buffer.from(firma(caduca));
  const recibido = Buffer.from(f);
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}
