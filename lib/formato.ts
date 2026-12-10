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

/** 1.234.567 € → "1,2 millones €"; por debajo del millón, la cifra entera. */
export function eurosCortos(euros: number): string {
  if (euros >= 1_000_000) return `${numero(euros / 1_000_000, euros >= 10_000_000 ? 0 : 1)} millones €`;
  return `${numero(euros)} €`;
}
