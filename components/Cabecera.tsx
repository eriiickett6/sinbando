import { Buscador } from "./Buscador";
import { CabeceraMarco } from "./CabeceraMarco";
import { Navegacion } from "./Navegacion";
import { todasLasPersonas, todosLosCasos } from "@/lib/consultas";
import Link from "next/link";

export function Cabecera() {
  // Índice ligero para el buscador: solo títulos, nombres y estados
  const indice = [
    ...todosLosCasos().map((c) => ({
      tipo: "caso" as const,
      titulo: c.titulo,
      detalle: c.entradilla.slice(0, 110),
      href: `/casos/${c.slug}`,
      estado: c.estado,
      claves: [c.titulo, c.tribunal, ...c.personas.map((p) => p.nombre)].join(" "),
    })),
    ...todasLasPersonas().map((p) => ({
      tipo: "persona" as const,
      titulo: p.nombre,
      detalle: `${p.papel}. ${p.caso.titulo}`,
      href: `/casos/${p.caso.slug}`,
      estado: p.estado,
      claves: `${p.nombre} ${p.papel}`,
    })),
  ];

  return (
    <CabeceraMarco>
      <div className="contenedor">
        <Link href="/" className="marca" aria-label="Sin Bando, ir a la portada">
          <span>Sin</span>Bando
        </Link>
        <Navegacion />
        <Buscador indice={indice} />
      </div>
    </CabeceraMarco>
  );
}
