import { opinar } from "@/app/(web)/participar/acciones";
import { numero } from "@/lib/formato";
import { clienteServicio, usuarioActual } from "@/lib/sesion";

type Voto = "a_favor" | "en_contra" | "neutral";
const ORDEN: Voto[] = ["a_favor", "neutral", "en_contra"];
const COLOR: Record<Voto, string> = { a_favor: "#1f8a5b", neutral: "#9aa3af", en_contra: "#c2410c" };

/** "¿Qué opinas?": cada usuario con cuenta vota una vez (puede cambiar) y se ve el reparto. */
export async function Opinion({
  hilo,
  ruta,
  pregunta,
  etiquetas = { a_favor: "De acuerdo", neutral: "No lo tengo claro", en_contra: "En desacuerdo" },
}: {
  hilo: string;
  ruta: string;
  pregunta: string;
  etiquetas?: Record<Voto, string>;
}) {
  const sb = clienteServicio();
  if (!sb) return null;
  const [{ data }, usuario] = await Promise.all([sb.from("opiniones_recuento").select("voto, total").eq("clave", hilo), usuarioActual()]);
  const cuenta: Record<Voto, number> = { a_favor: 0, neutral: 0, en_contra: 0 };
  for (const r of (data ?? []) as { voto: Voto; total: number }[]) cuenta[r.voto] = r.total;
  const total = cuenta.a_favor + cuenta.neutral + cuenta.en_contra;
  const mio = usuario ? ((await sb.from("opiniones").select("voto").eq("clave", hilo).eq("user_id", usuario.id).maybeSingle()).data?.voto as Voto | undefined) : undefined;
  let x = 0;

  return (
    <section className="bloque opinion" aria-labelledby={`t-op-${hilo}`}>
      <h2 id={`t-op-${hilo}`}>{pregunta}</h2>
      <form action={opinar} className="opinion-botones">
        <input type="hidden" name="hilo" value={hilo} />
        <input type="hidden" name="ruta" value={ruta} />
        {ORDEN.map((v) => (
          <button key={v} type="submit" name="voto" value={v} className="opinion-boton" data-voto={v} aria-pressed={mio === v}>
            {etiquetas[v]}
          </button>
        ))}
      </form>
      {total > 0 ? (
        <>
          <svg className="opinion-barra" viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="Reparto de opiniones">
            {ORDEN.map((v) => {
              const w = (cuenta[v] / total) * 100;
              const r = <rect key={v} x={x} y="0" width={w} height="10" fill={COLOR[v]} />;
              x += w;
              return r;
            })}
          </svg>
          <ul className="opinion-leyenda">
            {ORDEN.map((v) => (
              <li key={v} data-voto={v}>
                {etiquetas[v]}: <strong>{numero((cuenta[v] / total) * 100)} %</strong>
              </li>
            ))}
          </ul>
          <p className="nota">
            {numero(total)} {total === 1 ? "persona ha opinado" : "personas han opinado"}. Es la opinión de quien usa la web, no una encuesta
            representativa.{!usuario && " Para votar necesitas una cuenta gratis."}
          </p>
        </>
      ) : (
        <p className="nota">Nadie ha opinado todavía. {usuario ? "Sé el primero." : "Entra con tu email (gratis) y sé el primero."}</p>
      )}
    </section>
  );
}
