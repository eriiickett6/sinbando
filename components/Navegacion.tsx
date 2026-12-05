"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/casos", texto: "Casos" },
  { href: "/videos", texto: "Vídeos" },
  { href: "/personas", texto: "Personas" },
  { href: "/partidos", texto: "Partidos" },
  { href: "/comunidades", texto: "Deuda" },
  { href: "/pactos", texto: "Pactos" },
  { href: "/documentos", texto: "Documentos" },
  { href: "/como-funciona", texto: "Cómo funciona" },
];

export function Navegacion() {
  const ruta = usePathname();
  return (
    <nav className="navegacion" aria-label="Principal">
      <ul>
        {ENLACES.map((e) => {
          const activo = ruta === e.href || ruta.startsWith(`${e.href}/`);
          return (
            <li key={e.href}>
              <Link href={e.href} aria-current={activo ? "page" : undefined}>
                {e.texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
