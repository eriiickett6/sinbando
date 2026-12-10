import "server-only";
import { clienteServicio } from "@/lib/sesion";

export interface HiloForo {
  id: string;
  categoria: string;
  titulo: string;
  texto: string;
  alias: string;
  respuestas: number;
  fijado: boolean;
  ultima: string;
  creado: string;
}
const CAMPOS = "id, categoria, titulo, texto, alias, respuestas, fijado, ultima, creado";

export async function hilosForo(categoria?: string, limite = 50): Promise<HiloForo[] | null> {
  const sb = clienteServicio();
  if (!sb) return null;
  let q = sb.from("foro_hilos").select(CAMPOS).eq("estado", "visible");
  if (categoria) q = q.eq("categoria", categoria);
  const { data } = await q.order("fijado", { ascending: false }).order("ultima", { ascending: false }).limit(limite);
  return (data ?? []) as HiloForo[];
}

export async function hiloForo(id: string): Promise<HiloForo | null> {
  const sb = clienteServicio();
  if (!sb || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await sb.from("foro_hilos").select(CAMPOS).eq("id", id).eq("estado", "visible").maybeSingle();
  return (data as HiloForo) ?? null;
}

export async function recuentoForo(): Promise<Record<string, number>> {
  const lista = (await hilosForo(undefined, 1000)) ?? [];
  const r: Record<string, number> = {};
  for (const h of lista) r[h.categoria] = (r[h.categoria] ?? 0) + 1;
  return r;
}
