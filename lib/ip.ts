/** IP del visitante. nginx pone X-Real-IP con la dirección real y sobrescribe lo que mande el cliente. */
export function ipDe(h: Headers): string {
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "desconocida";
}
