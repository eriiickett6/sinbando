"use client";

import { usePathname } from "next/navigation";

export function CabeceraMarco({ children }: { children: React.ReactNode }) {
  const oscura = usePathname() === "/";
  return <header className={oscura ? "cabecera cabecera-oscura" : "cabecera"}>{children}</header>;
}
