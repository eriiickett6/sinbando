const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Formatea fechas ISO parciales: "2020", "2020-10" o "2020-10-14". */
export function fechaLarga(iso: string): string {
  const [a, m, d] = iso.split("-");
  if (!m) return a;
  const mes = MESES[Number(m) - 1];
  if (!d) return `${mes} de ${a}`;
  return `${Number(d)} de ${mes} de ${a}`;
}

export function numero(valor: number, decimales = 0): string {
  return valor.toLocaleString("es-ES", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}
