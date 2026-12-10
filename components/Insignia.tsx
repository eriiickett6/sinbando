import { esClaro } from "@/lib/colores-partido";

// Distintivo de un partido: sus siglas sobre su color. No es el logotipo oficial.
export function Insignia({ clave, siglas, tam = "normal" }: { clave: string; siglas: string; tam?: "mini" | "normal" | "grande" }) {
  return (
    <span className="insignia" data-partido={clave} data-claro={esClaro(clave) || undefined} data-tam={tam}>
      {siglas}
    </span>
  );
}
