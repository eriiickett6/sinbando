import type { Metadata } from "next";
import { Comentarios } from "@/components/Comentarios";
import { Opinion } from "@/components/Opinion";

import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraEstados } from "@/components/BarraEstados";
import { Insignia } from "@/components/Insignia";
import { IMPORTES } from "@/lib/data/importes";
import { MEDIDAS, PARTIDOS_PROGRAMA } from "@/lib/data/programas";
import { eurosCortos } from "@/lib/formato";
import { PoderPartido } from "@/components/PoderPartido";
import { ProgramaPartido } from "@/components/ProgramaPartido";
import { TarjetaCaso } from "@/components/TarjetaCaso";
import { estadosPorPartido, partidoPorSlug, todosLosCasos } from "@/lib/consultas";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = partidoPorSlug((await params).slug);
  if (!p) return {};
  const de = ["pp", "psoe", "pnv", "gil", "pil"].includes(p.slug) ? "del" : "de";
  const n = todosLosCasos({ partido: p.slug }).length;
  return {
    title: `Casos judiciales y de corrupción ${de} ${p.siglas}`,
    description: `${n} ${n === 1 ? "caso documentado" : "casos documentados"} ${de} ${p.nombre}: ${n === 1 ? "en qué punto está, qué dijeron los tribunales y qué dice la defensa" : "condenas, causas abiertas y archivos"}, con sus fuentes.`,
  };
}

export default async function FichaPartido({ params }: { params: Params }) {
  const partido = partidoPorSlug((await params).slug);
  if (!partido) notFound();
  const casos = todosLosCasos({ partido: partido.slug });
  const estados = estadosPorPartido(partido.slug);
  const firmes = estados.filter((d) => d.estado === "condena_firme" || d.estado === "condena_supremo").reduce((s, d) => s + d.total, 0);
  const programa = PARTIDOS_PROGRAMA.find((x) => x.slug === partido.slug);
  const tienePrograma = programa && MEDIDAS.some((m) => m.partido === programa.id);
  const dineroFirme = IMPORTES.filter((i) => i.firmeza === "firme").reduce((suma, i) => {
    if (i.porPartido) return suma + (i.porPartido[partido.slug] ?? 0);
    return casos.find((c) => c.slug === i.slug)?.partidos[0] === partido.slug ? suma + i.euros : suma;
  }, 0);

  return (
    <div className="pagina-partido" data-partido={partido.slug}>
      <header className="partido-heroe">
        <div className="contenedor">
          <nav className="miga" aria-label="Estás aquí">
            <ol>
              <li><Link href="/">Portada</Link></li>
              <li><Link href="/partidos">Partidos</Link></li>
              <li aria-current="page">{partido.siglas}</li>
            </ol>
          </nav>
          <div className="partido-heroe-fila">
            <Insignia clave={partido.slug} siglas={partido.siglas} tam="grande" />
            <div>
              <h1>{partido.nombre}: casos, votos y gobiernos</h1>
              {partido.nota && <p className="partido-nota">{partido.nota}</p>}
            </div>
          </div>
          <dl className="partido-datos">
            <div>
              <dt>Diputados tras el 29-N</dt>
              <dd>{programa ? programa.escanos : "—"}</dd>
            </div>
            <div>
              <dt>Casos documentados</dt>
              <dd>{casos.length}</dd>
            </div>
            <div>
              <dt>Con condena firme</dt>
              <dd>{firmes}</dd>
            </div>
            <div>
              <dt>Dinero fijado en sentencias firmes</dt>
              <dd>{dineroFirme ? eurosCortos(dineroFirme) : "—"}</dd>
            </div>
          </dl>
          <nav className="partido-secciones" aria-label="Secciones de esta página">
            <a href="#casos">Casos</a>
            <a href="#t-gobierna">Dónde gobierna</a>
            <a href="#t-como-vota">Cómo vota</a>
            {tienePrograma && <a href="#t-programa">Su programa</a>}
          </nav>
        </div>
      </header>

      <div className="contenedor pagina-partido-cuerpo">
        <section aria-labelledby="casos" className="bloque">
          <h2 id="casos">Casos</h2>
          <p className="nota">
            Que un caso aparezca aquí no significa que el partido esté condenado. Cada ficha explica qué relación tiene el partido con
            el caso. El dinero solo suma cifras de sentencias firmes: <Link href="/dinero">así se calcula</Link>.
          </p>
          <BarraEstados datos={estados} />
          <ul className="casos">
            {casos.map((c) => (
              <TarjetaCaso key={c.slug} caso={c} />
            ))}
          </ul>
        </section>
        <PoderPartido slug={partido.slug} />
        <ProgramaPartido slug={partido.slug} />
        <Opinion hilo={`partido-${partido.slug}`} ruta={`/partidos/${partido.slug}`} pregunta={`¿Cómo valoras lo que está haciendo ${partido.nombre}?`} etiquetas={{ a_favor: "Bien", neutral: "Regular", en_contra: "Mal" }} />
        <Comentarios hilo={`partido-${partido.slug}`} ruta={`/partidos/${partido.slug}`} titulo="Debate" />
      </div>
    </div>
  );
}
