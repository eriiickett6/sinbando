import type { Estado } from "./types";

interface InfoEstado {
  etiqueta: string;
  explicacion: string;
  /** Orden en listados: de más grave y definitivo a menos */
  orden: number;
}

export const ESTADOS: Record<Estado, InfoEstado> = {
  condena_firme: {
    etiqueta: "Condena firme",
    explicacion: "Hay sentencia y ya no se puede recurrir.",
    orden: 1,
  },
  condena_supremo: {
    etiqueta: "Condena del Supremo",
    explicacion: "Juzgado y condenado directamente por el Tribunal Supremo.",
    orden: 2,
  },
  condena_recurrible: {
    etiqueta: "Condena recurrible",
    explicacion: "Hay sentencia, pero todavía se puede recurrir. Mientras tanto rige la presunción de inocencia.",
    orden: 3,
  },
  anulada_parcial: {
    etiqueta: "Anulada en parte",
    explicacion: "Un tribunal superior anuló parte de la condena y mandó revisarla.",
    orden: 4,
  },
  pendiente_sentencia: {
    etiqueta: "Pendiente de sentencia",
    explicacion: "El juicio ha terminado y el tribunal aún no ha decidido. Nadie está condenado.",
    orden: 5,
  },
  pendiente_juicio: {
    etiqueta: "Pendiente de juicio",
    explicacion: "El juez ha enviado el caso a juicio. Nadie está condenado.",
    orden: 6,
  },
  investigado: {
    etiqueta: "Investigado",
    explicacion: "Hay una investigación judicial abierta. No implica culpa.",
    orden: 7,
  },
  sancion_administrativa: {
    etiqueta: "Sanción administrativa",
    explicacion: "Multa de un organismo como el Tribunal de Cuentas. No es una condena penal.",
    orden: 8,
  },
  sobreseido: {
    etiqueta: "Sobreseído",
    explicacion: "La causa se cerró sin juicio para esa persona.",
    orden: 9,
  },
  absuelto: {
    etiqueta: "Absuelto",
    explicacion: "Juzgado y declarado no culpable.",
    orden: 10,
  },
  archivado: {
    etiqueta: "Archivado",
    explicacion: "El juez cerró la investigación sin llevar a nadie a juicio.",
    orden: 11,
  },
};

export function etiquetaEstado(estado: Estado): string {
  return ESTADOS[estado].etiqueta;
}

export function esEstado(valor: string | undefined): valor is Estado {
  return typeof valor === "string" && Object.prototype.hasOwnProperty.call(ESTADOS, valor);
}
