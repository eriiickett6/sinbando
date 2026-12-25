"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** Bloque de AdSense. Pide el anuncio cuando está a punto de verse y otra vez al cambiar de página sin recargar. */
export function AdSense({ cliente, slot }: { cliente: string; slot: string }) {
  const ruta = usePathname();
  return <Bloque key={ruta} cliente={cliente} slot={slot} />;
}

function Bloque({ cliente, slot }: { cliente: string; slot: string }) {
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        if (el.dataset.adsbygoogleStatus) return;
        try {
          (window.adsbygoogle ??= []).push({});
        } catch {
          /* bloqueador de anuncios */
        }
      },
      { rootMargin: "400px" },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return <ins ref={ref} className="adsbygoogle" data-ad-client={cliente} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />;
}
