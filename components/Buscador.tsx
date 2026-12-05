"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Sello } from "./Sello";
import type { Estado } from "@/lib/types";

interface Entrada {
  tipo: "caso" | "persona";
  titulo: string;
  detalle: string;
  href: string;
  estado: Estado;
  claves: string;
}

// Quita tildes y pasa a minúsculas para buscar "borras" y encontrar "Borràs"
const normalizar = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function Buscador({ indice }: { indice: Entrada[] }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [consulta, setConsulta] = useState("");
  const [activo, setActivo] = useState(0);
  const router = useRouter();

  const resultados = useMemo(() => {
    const q = normalizar(consulta.trim());
    if (!q) return indice.filter((e) => e.tipo === "caso").slice(0, 8);
    const palabras = q.split(/\s+/);
    return indice.filter((e) => palabras.every((p) => normalizar(e.claves).includes(p))).slice(0, 12);
  }, [consulta, indice]);

  function abrir() {
    setConsulta("");
    setActivo(0);
    dialogo.current?.showModal();
    requestAnimationFrame(() => campo.current?.focus());
  }

  function cerrar() {
    dialogo.current?.close();
  }

  useEffect(() => {
    function atajo(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        abrir();
      }
    }
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, []);

  function teclas(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActivo((a) => Math.min(a + 1, resultados.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && resultados[activo]) {
      e.preventDefault();
      cerrar();
      router.push(resultados[activo].href);
    }
  }

  return (
    <>
      <button type="button" className="buscar-boton" onClick={abrir} aria-haspopup="dialog">
        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        Buscar
        <kbd>Ctrl K</kbd>
      </button>

      <dialog
        ref={dialogo}
        className="buscador"
        aria-label="Buscar casos y personas"
        onClick={(e) => e.target === dialogo.current && cerrar()}
      >
        <div className="buscador-campo">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <input
            ref={campo}
            type="search"
            value={consulta}
            maxLength={80}
            placeholder="Busca un caso, una persona o un tribunal"
            aria-label="Buscar"
            aria-controls="buscador-resultados"
            onChange={(e) => {
              setConsulta(e.target.value);
              setActivo(0);
            }}
            onKeyDown={teclas}
          />
          <button type="button" onClick={cerrar}>
            Cerrar
          </button>
        </div>
        {resultados.length > 0 ? (
          <ul id="buscador-resultados" className="buscador-resultados">
            {resultados.map((r, i) => (
              <li key={r.tipo + r.href + r.titulo}>
                <Link href={r.href} data-activo={i === activo} onClick={cerrar} onMouseEnter={() => setActivo(i)}>
                  <strong>{r.titulo}</strong>
                  <small>{r.tipo === "persona" ? r.detalle : r.detalle + "..."}</small>
                  <Sello estado={r.estado} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="buscador-vacio">No hay resultados para "{consulta}". Prueba con un apellido o el nombre del caso.</p>
        )}
      </dialog>
    </>
  );
}
