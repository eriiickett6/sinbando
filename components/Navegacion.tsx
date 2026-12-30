"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/noticias", texto: "Noticias" },
  { href: "/casos", texto: "Casos" },
  { href: "/videos", texto: "Vídeos" },
  { href: "/gobiernos", texto: "Quién gobierna" },
  { href: "/votaciones", texto: "Votaciones" },
  { href: "/partidos", texto: "Partidos" },
  { href: "/programas", texto: "Programas" },
  { href: "/guias", texto: "Guías" },
  { href: "/foro", texto: "Foro" },
];

export function Navegacion({ foro }: { foro: boolean }) {
  const ruta = usePathname();
  return (
    <nav className="navegacion" aria-label="Principal">
      <ul>
        {ENLACES.filter((e) => foro || e.href !== "/foro").map((e) => {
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
