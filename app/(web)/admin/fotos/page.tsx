import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { esAdmin } from "@/lib/admin";
import { normaliza } from "@/lib/diputados";
import { partidosConLogo, personas } from "@/lib/imagenes";
import { quitarImagen } from "./acciones";
import { Subir } from "./Subir";

export const metadata: Metadata = { title: "Fotos y logos", robots: { index: false, follow: false } };

type Busqueda = Promise<{ q?: string; persona?: string; logo?: string }>;
const uno = (v: unknown) => (typeof v === "string" ? v.slice(0, 120) : "");

export default async function Fotos({ searchParams }: { searchParams: Busqueda }) {
  if (!(await esAdmin())) redirect("/admin");
  const b = await searchParams;
  const todas = personas();
  const logos = partidosConLogo();
  const persona = todas.find((p) => p.slug === uno(b.persona));
  const logo = logos.find((l) => l.slug === uno(b.logo));
  const elegido = persona ?? logo;
  const tipo = persona ? "fotos" : "logos";
  const terminos = normaliza(uno(b.q)).split(" ").filter(Boolean);
  const prioritarias = todas.filter((p) => p.prioridad);
  const lista = terminos.length ? todas.filter((p) => terminos.every((t) => normaliza(p.nombre).includes(t))).slice(0, 60) : prioritarias.filter((p) => !p.foto);
  const siguiente = todas.find((p) => !p.foto && p.slug !== persona?.slug);

  return (
    <div className="contenedor pagina estrecha admin">
      <nav className="miga" aria-label="Estás en"><ol><li><Link href="/admin">Administración</Link></li><li><Link href="/admin/fotos">Fotos y logos</Link></li></ol></nav>
      <h1>{elegido ? elegido.nombre : "Fotos y logos"}</h1>
      {elegido ? (
        <section className="bloque">
          {persona && (
            <>
              <p>{persona.detalle}. <Link href={persona.href}>Ver su ficha</Link></p>
              <p>
                <a className="boton boton-fantasma" target="_blank" rel="noopener noreferrer" href={`https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(persona.busqueda)}`}>
                  Buscar en Wikimedia Commons
                </a>
              </p>
              <p className="nota">Comprueba que sea esa persona y no otra con el mismo nombre.</p>
            </>
          )}
          {elegido.foto && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={persona ? "vista-foto" : "vista-logo"} src={`/imagen/${tipo}/${elegido.slug}?admin=${Date.now()}`} alt="La que hay ahora" />
              <form action={quitarImagen}>
                <input type="hidden" name="tipo" value={tipo} />
                <input type="hidden" name="slug" value={elegido.slug} />
                <button className="enlace-boton" type="submit">Quitar la que hay</button>
              </form>
            </>
          )}
          <Subir key={`${tipo}-${elegido.slug}`} tipo={tipo} slug={elegido.slug} />
          {persona && siguiente && <p><Link href={`/admin/fotos?persona=${siguiente.slug}`}>Siguiente sin foto: {siguiente.nombre}</Link></p>}
        </section>
      ) : (
        <>
          <p>
            Fotos puestas: {todas.filter((p) => p.foto).length} de {todas.length}. De las más visitadas: {prioritarias.filter((p) => p.foto).length} de {prioritarias.length}.
          </p>
          <form className="buscador-lista" action="/admin/fotos"><div><input type="search" name="q" defaultValue={uno(b.q)} aria-label="Nombre" placeholder="Busca a cualquiera por su nombre" /><button className="boton" type="submit">Buscar</button></div></form>
          <h2>{terminos.length ? "Resultados" : "Empieza por estas"}</h2>
          {lista.length === 0 && <p>{terminos.length ? "Nadie se llama así." : "Las más visitadas ya tienen foto. Busca a otras por su nombre."}</p>}
          <ul className="lista-fotos">{lista.map((p) => <li key={p.slug}><Link href={`/admin/fotos?persona=${p.slug}`} prefetch={false}>{p.nombre}</Link><span>{p.detalle}{p.foto ? ". Ya tiene foto" : ""}</span></li>)}</ul>
          <h2>Logos</h2>
          <ul className="lista-fotos">{logos.map((l) => <li key={l.slug}><Link href={`/admin/fotos?logo=${l.slug}`} prefetch={false}>{l.nombre}</Link><span>{l.foto ? "Puesto" : "Falta"}</span></li>)}</ul>
        </>
      )}
    </div>
  );
}
