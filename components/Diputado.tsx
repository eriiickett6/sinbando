import Link from "next/link";
import { CARGOS, clavePartido, fotoDe, iniciales, logoDe, nombreCorto, sueldoDe, type Diputado } from "@/lib/diputados";
import { euros } from "@/lib/sueldos";

export function Retrato({ d, grande }: { d: Diputado; grande?: boolean }) {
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

export function TarjetaDiputado({ d, provincia }: { d: Diputado; provincia?: boolean }) {
  const cargo = CARGOS[d.slug];
  return (
    <li className="tarjeta-diputado" data-partido={clavePartido(d.partido)}>
      <Retrato d={d} />
      <div>
        <Link href={`/congreso/${d.slug}`} prefetch={false}>{nombreCorto(d)}</Link>
        <span className="diputado-cargo">{[cargo?.titulo, provincia || !cargo ? `Por ${d.provincia}` : null].filter(Boolean).join(". ")}</span>
        <span className="diputado-pie"><Siglas partido={d.partido} /><b>{euros(sueldoDe(d).total)}</b><span>al mes</span></span>
      </div>
    </li>
  );
}
