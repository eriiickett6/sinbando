"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/casos", texto: "Casos" },
  { href: "/partidos", texto: "Partidos" },
  { href: "/comunidades", texto: "Comunidades" },
  { href: "/metodologia", texto: "Cómo trabajamos" },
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
