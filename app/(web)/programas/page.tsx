import type { Metadata } from "next";
import Link from "next/link";
import { FUENTES, MEDIDAS, PARTIDOS_PROGRAMA, PERFILES } from "@/lib/data/programas";
import { Comparador } from "./Comparador";

export const metadata: Metadata = {
  title: "¿Qué te da y qué te quita cada partido?",
  description:
    "Los programas del 29-N según tu situación: alquiler, hijos, autónomo, pensionista, joven… Qué ayudas promete cada partido y qué quiere eliminar.",
};

export default function Programas() {
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>¿Qué te da y qué te quita cada partido?</h1>
        <p>
          Las medidas de los programas de las elecciones del 29 de noviembre de 2026 que te afectan directamente. Marca tu situación y
          verás, partido a partido, qué te daría y qué te quitaría.
        </p>
      </header>

      <aside className="aviso-ia" aria-label="Cómo leer esta página">
        <p>
          <strong>Cómo leerlo.</strong> «Te da» significa que la medida te da dinero, una ayuda, una rebaja de impuestos o un derecho nuevo.
          «Te quita» significa que elimina o recorta algo que tienes hoy, o te pone un impuesto o un límite nuevo. No dice si al final te
          conviene: muchas medidas tienen efectos indirectos que los expertos discuten (por ejemplo, si topar el alquiler hace que haya más o
          menos pisos). Son promesas de campaña, no leyes, y salen de resúmenes publicados por medios: cada una enlaza al suyo.
        </p>
      </aside>

      <Comparador perfiles={PERFILES} partidos={PARTIDOS_PROGRAMA} medidas={MEDIDAS} fuentes={FUENTES} />

      <p className="nota">
        ¿Qué se está pactando de verdad? Mira <Link href="/negociacion">lo que se sabe de la negociación entre PP y Vox</Link>. Si ves una
        medida mal resumida, <Link href="/rectificar">avísanos</Link>.
      </p>
    </div>
  );
}
