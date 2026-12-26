import type { Metadata } from "next";
import Link from "next/link";
import { CreditoFoto } from "@/components/Diputado";
import { personas } from "@/lib/imagenes";

export const metadata: Metadata = { title: "Autores de las fotos", description: "Autor y licencia de cada foto de la web.", robots: { index: false, follow: true } };

export default function CreditosFotos() {
  const con = personas().filter((p) => p.foto).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  return (
    <div className="contenedor pagina estrecha">
      <h1>Autores de las fotos</h1>
      <p>Solo usamos fotos con licencia libre o con permiso. Los logos son marcas de cada partido y se usan para identificarlo: ningún partido patrocina ni respalda esta web.</p>
      {con.length === 0 ? <p>Todavía no hay fotos.</p> : <ul className="lista-fotos">{con.map((p) => <li key={p.slug}><Link href={p.href}>{p.nombre}</Link><CreditoFoto slug={p.slug} /></li>)}</ul>}
      <p>¿Eres el autor de una foto o sales en ella y quieres que la cambiemos? <Link href="/rectificar">Escríbenos</Link>.</p>
    </div>
  );
}
