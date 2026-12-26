import Link from "next/link";
import { cargoVisible, clavePartido, fotoDe, iniciales, logoDe, nombreCorto, sueldoDe, type Diputado } from "@/lib/diputados";
import { LICENCIAS } from "@/lib/licencias";
import { euros } from "@/lib/sueldos";

export function CreditoFoto({ slug }: { slug: string }) {
  const c = fotoDe(slug)?.credito;
  if (!c) return null;
  const l = LICENCIAS[c.licencia];
  return (
    <p className="credito-foto">
      Foto: {c.url ? <a href={c.url} rel="noopener nofollow">{c.autor}</a> : c.autor}
      {l && <>, {l.url ? <a href={l.url} rel="license noopener">{l.nombre}</a> : l.nombre.toLowerCase()}. Recortada</>}.
    </p>
  );
}

type Persona = { slug: string; nombre: string; conocido?: string; partido: string };

export function Retrato({ d, grande }: { d: Persona; grande?: boolean }) {
  const foto = fotoDe(d.slug);
  return (
    <span className={`retrato${grande ? " retrato-grande" : ""}`} data-partido={clavePartido(d.partido)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto ? <img src={foto.src} alt={`Foto de ${nombreCorto(d)}`} loading="lazy" /> : <span aria-hidden="true">{iniciales(d)}</span>}
    </span>
  );
}

export function Siglas({ partido }: { partido: string }) {
  const logo = logoDe(partido);
  return (
    <span className="siglas" data-partido={clavePartido(partido)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <img src={logo} alt={partido} loading="lazy" /> : partido}
    </span>
  );
}

/** Tarjeta común para diputados, senadores y ministros. */
export function TarjetaCargo({ d, href, detalle, importe }: { d: Persona; href?: string; detalle: string; importe: number }) {
  return (
    <li className="tarjeta-diputado" data-partido={clavePartido(d.partido)}>
      <Retrato d={d} />
      <div>
        {href ? <Link href={href} prefetch={false}>{nombreCorto(d)}</Link> : <b>{nombreCorto(d)}</b>}
        <span className="diputado-cargo">{detalle}</span>
        <span className="diputado-pie"><Siglas partido={d.partido} /><b>{euros(importe)}</b><span>al mes</span></span>
      </div>
    </li>
  );
}

export function TarjetaDiputado({ d, provincia }: { d: Diputado; provincia?: boolean }) {
  const cargo = cargoVisible(d);
  return <TarjetaCargo d={d} href={`/congreso/${d.slug}`} importe={sueldoDe(d).total} detalle={[cargo, provincia || !cargo ? `Por ${d.provincia}` : null].filter(Boolean).join(". ")} />;
}
