import Link from "next/link";
import { SITE } from "@/lib/site";
import { fechaLarga } from "@/lib/formato";
import { ultimaActualizacion } from "@/lib/consultas";

export function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor">
        <div>
          <p>
            <strong>{SITE.nombre}</strong>. {SITE.lema}
          </p>
          <p>Última revisión de los casos: {fechaLarga(ultimaActualizacion())}.</p>
        </div>
        <nav aria-label="Sobre la web">
          <ul>
            <li><Link href="/metodologia">Cómo trabajamos</Link></li>
            <li><Link href="/financiacion">Quién nos paga</Link></li>
            <li><Link href="/rectificar">Pedir una rectificación</Link></li>
          </ul>
        </nav>
        <nav aria-label="Información legal">
          <ul>
            <li><Link href="/aviso-legal">Aviso legal</Link></li>
            <li><Link href="/privacidad">Privacidad</Link></li>
            <li><a href={`mailto:${SITE.correo}`}>{SITE.correo}</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
