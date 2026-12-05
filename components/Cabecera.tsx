import Link from "next/link";
import { Navegacion } from "./Navegacion";

export function Cabecera() {
  return (
    <header className="cabecera">
      <div className="contenedor">
        <Link href="/" className="marca" aria-label="Sin Bando, ir a la portada">
          <span>Sin</span>Bando
        </Link>
        <Navegacion />
      </div>
    </header>
  );
}
