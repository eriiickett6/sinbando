import { ESTADOS } from "@/lib/estado";
import type { Estado } from "@/lib/types";

export function Sello({ estado, grande = false }: { estado: Estado; grande?: boolean }) {
  return (
    <span className={grande ? "sello sello-grande" : "sello"} data-estado={estado} title={ESTADOS[estado].explicacion}>
      {ESTADOS[estado].etiqueta}
    </span>
  );
}
