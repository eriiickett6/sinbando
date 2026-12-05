export type Estado =
  | "condena_firme"
  | "condena_supremo"
  | "condena_recurrible"
  | "pendiente_sentencia"
  | "pendiente_juicio"
  | "investigado"
  | "anulada_parcial"
  | "archivado"
  | "sobreseido"
  | "absuelto"
  | "sancion_administrativa";

export type TipoFuente = "oficial" | "prensa";

export interface Fuente {
  titulo: string;
  url: string;
  tipo: TipoFuente;
}

export interface Persona {
  nombre: string;
  papel: string;
  estado: Estado;
  detalle: string;
}

export interface Hito {
  /** ISO: AAAA, AAAA-MM o AAAA-MM-DD */
  fecha: string;
  texto: string;
}

export interface Caso {
  slug: string;
  titulo: string;
  partidos: string[];
  relacionPartido: string;
  estado: Estado;
  tribunal: string;
  periodo: string;
  entradilla: string;
  resumen: string[];
  probado: string[];
  pendiente: string[];
  personas: Persona[];
  hitos: Hito[];
  dinero?: { cifra: string; explicacion: string };
  defensa: string;
  fuentes: Fuente[];
  actualizado: string;
}

export interface Partido {
  slug: string;
  nombre: string;
  siglas: string;
  nota?: string;
}

export interface DeudaCcaa {
  ccaa: string;
  slug: string;
  pctPib: number;
}
