import { Palabras, SelloPeli, iniciales, type Toma } from "./Pelicula";
import { ESTADOS } from "@/lib/estado";
import { fechaLarga } from "@/lib/formato";
import { nombresPartidos, partidoPorSlug } from "@/lib/consultas";
import type { Caso, Estado } from "@/lib/types";

// Documental horizontal (1920x1080) de un caso, por capítulos. Sin fotos de personas reales:
// ilustraciones dibujadas, documentos recreados y diagramas.

export const ANIMACION_DOC = 8;

function Tribunal() {
  return (
    <svg className="d-ilus d-tribunal" viewBox="0 0 400 300" aria-hidden="true">
      <path className="d-traza t1" d="M40 110 L200 40 L360 110 Z" />
      <path className="d-traza t2" d="M50 120 H350 M60 270 H340 M40 285 H360" />
      {[80, 130, 180, 220, 270, 320].map((x, i) => (
        <path key={x} className={`d-traza t${3 + (i % 3)}`} d={`M${x} 130 V262`} />
      ))}
      <circle className="d-traza t3" cx="200" cy="85" r="14" />
    </svg>
  );
}

function Mazo() {
  return (
    <svg className="d-ilus d-mazo" viewBox="0 0 300 300" aria-hidden="true">
      <g className="d-golpe">
        <rect className="d-traza t1" x="60" y="70" width="120" height="56" rx="10" transform="rotate(-35 120 98)" />
        <path className="d-traza t2" d="M150 120 L240 210" />
      </g>
      <rect className="d-traza t3" x="40" y="236" width="170" height="30" rx="6" />
    </svg>
  );
}

function Papeles() {
  return (
    <svg className="d-ilus d-papeles" viewBox="0 0 300 300" aria-hidden="true">
      <rect className="d-traza t1" x="70" y="40" width="160" height="210" rx="6" transform="rotate(-8 150 145)" />
      <rect className="d-traza t2" x="80" y="50" width="160" height="210" rx="6" />
      {[90, 120, 150, 180, 210].map((y, i) => (
        <path key={y} className={`d-traza t${3 + (i % 3)}`} d={`M105 ${y} H${i % 2 ? 190 : 215}`} />
      ))}
      <circle className="d-traza t4" cx="215" cy="215" r="34" />
      <path className="d-traza t5" d="M240 240 L280 280" />
    </svg>
  );
}

function Balanza() {
  return (
    <svg className="d-ilus d-balanza" viewBox="0 0 300 260" aria-hidden="true">
      <path className="d-traza t1" d="M150 30 V230 M90 230 H210" />
      <g className="d-brazo">
        <path className="d-traza t2" d="M40 70 H260" />
        <path className="d-traza t3" d="M40 70 L15 140 H65 Z M260 70 L235 140 H285 Z" />
      </g>
    </svg>
  );
}

function Capitulo({ numero, titulo }: { numero: number; titulo: string }) {
  return (
    <div className="d-capitulo">
      <span>Capítulo {numero}</span>
      <strong>{titulo}</strong>
    </div>
  );
}

export function tomasDocumental(caso: Caso): Toma[] {
  const t: Toma[] = [];
  const estado = ESTADOS[caso.estado];
  const tribunal = caso.tribunal.split(" (")[0];
  const partido = partidoPorSlug(caso.partidos[0]);

  t.push({
    id: "apertura",
    narracion: `${caso.titulo}. ${caso.entradilla}`,
    contenido: (
      <div className="d-escena d-apertura">
        <div className="d-apertura-texto">
          <p className="d-presenta">Sin Bando presenta</p>
          <h1 className="d-titulo">{caso.titulo}</h1>
          <p className="d-sub">
            {nombresPartidos(caso.partidos)}. {caso.periodo}. {tribunal}.
          </p>
          <div className="d-sello-apertura">
            <SelloPeli estado={caso.estado} grande />
          </div>
        </div>
        <Tribunal />
      </div>
    ),
  });

  const ilustraciones = [<Tribunal key="t" />, <Papeles key="p" />, <Mazo key="m" />];
  caso.resumen.forEach((parrafo, i) => {
    t.push({
      id: `contexto-${i}`,
      narracion: i === 0 ? `Capítulo uno: qué pasó. ${parrafo}` : parrafo,
      contenido: (
        <div className="d-escena d-dos">
          <div>
            {i === 0 && <Capitulo numero={1} titulo="Qué pasó" />}
            <Palabras texto={parrafo} clase="d-parrafo" />
          </div>
          {ilustraciones[i % 3]}
        </div>
      ),
    });
  });

  const personas = caso.personas.slice(0, 6);
  t.push({
    id: "protagonistas",
    narracion: `Capítulo dos: los protagonistas. ${personas.map((p) => `${p.nombre}, ${p.papel}. ${ESTADOS[p.estado].etiqueta}: ${p.detalle}`).join(" ")}`,
    contenido: (
      <div className="d-escena">
        <Capitulo numero={2} titulo="Los protagonistas" />
        <ul className={`d-personas d-n${personas.length}`}>
          {personas.map((p) => (
            <li key={p.nombre}>
              <span className="p-avatar" data-estado={p.estado}>
                {iniciales(p.nombre)}
              </span>
              <strong>{p.nombre}</strong>
              <em>{p.papel}</em>
              <span className="d-detalle">{p.detalle}</span>
              <SelloPeli estado={p.estado} />
            </li>
          ))}
        </ul>
      </div>
    ),
  });

  const implicados = caso.personas.slice(0, 4);
  t.push({
    id: "esquema",
    narracion: `Así encaja todo. ${caso.relacionPartido}`,
    contenido: (
      <div className="d-escena">
        <p className="p-rotulo">Cómo encaja todo</p>
        <div className="d-esquema">
          <ul className="d-izq">
            {implicados.map((p) => (
              <li key={p.nombre} className="d-nodo">
                <span className="p-avatar" data-estado={p.estado}>
                  {iniciales(p.nombre)}
                </span>
                <strong>{p.nombre}</strong>
              </li>
            ))}
          </ul>
          <svg className="d-flechas" viewBox="0 0 300 520" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <marker id="dpunta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" fill="#8db4ff" />
              </marker>
            </defs>
            {implicados.map((_, i) => {
              const y = implicados.length === 1 ? 260 : 60 + (i * 400) / (implicados.length - 1);
              return <path key={i} className={`p-flecha f${i}`} d={`M0 ${y} C 150 ${y}, 150 260, 290 260`} markerEnd="url(#dpunta)" />;
            })}
          </svg>
          <div className="d-centro">{caso.titulo}</div>
          <svg className="d-flecha-der" viewBox="0 0 200 40" aria-hidden="true">
            <path className="p-flecha f3" d="M0 20 H185" markerEnd="url(#dpunta)" />
          </svg>
          <div className="d-partido">
            <strong>{partido?.siglas ?? nombresPartidos(caso.partidos)}</strong>
            <span>{caso.relacionPartido}</span>
          </div>
        </div>
      </div>
    ),
  });

  const frases = (caso.probado.length ? caso.probado : caso.resumen.slice(1, 2)).slice(0, 3);
  t.push({
    id: "tribunales",
    narracion: `Capítulo tres: lo que consta. ${frases.join(" ")}`,
    contenido: (
      <div className="d-escena d-dos">
        <div>
          <Capitulo numero={3} titulo={caso.probado.length ? "Lo que dicen los tribunales" : "Lo que consta"} />
          <p className="d-nota">Los documentos que se muestran son recreaciones. Los originales están enlazados en la ficha.</p>
        </div>
        <div className="d-hoja">
          <div className="p-hoja-cabeza">
            <strong>{tribunal}</strong>
            <span>Recreación</span>
          </div>
          {frases.map((f, i) => (
            <div key={i} className={`d-frase d-frase-${i}`}>
              <div className="p-lineas" aria-hidden="true">
                <i /><i />
              </div>
              <p>
                <span className="d-subrayado">{f}</span>
              </p>
            </div>
          ))}
          <div className="p-hoja-sello">
            <SelloPeli estado={caso.estado} />
          </div>
        </div>
      </div>
    ),
  });

  if (caso.pendiente.length) {
    t.push({
      id: "pendiente",
      narracion: `Lo que falta por decidir. ${caso.pendiente.join(" ")}`,
      contenido: (
        <div className="d-escena d-dos">
          <div>
            <p className="p-rotulo">Lo que falta por decidir</p>
            <ul className="d-lista">
              {caso.pendiente.map((p, i) => (
                <li key={p} className={`d-item i${i}`}>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <Papeles />
        </div>
      ),
    });
  }

  const hitos = caso.hitos.slice(-6);
  t.push({
    id: "cronologia",
    narracion: `Capítulo cuatro: la cronología. ${hitos.map((h) => `${fechaLarga(h.fecha)}: ${h.texto}`).join(" ")}`,
    contenido: (
      <div className="d-escena">
        <Capitulo numero={4} titulo="La cronología" />
        <ol className={`d-linea d-n${hitos.length}`}>
          {hitos.map((h) => (
            <li key={h.fecha + h.texto}>
              <time>{fechaLarga(h.fecha)}</time>
              <span>{h.texto}</span>
            </li>
          ))}
        </ol>
      </div>
    ),
  });

  if (caso.dinero) {
    const cifra = caso.dinero.cifra;
    t.push({
      id: "dinero",
      narracion: `El dinero. ${cifra}. ${caso.dinero.explicacion}`,
      contenido: (
        <div className="d-escena d-dinero">
          <p className="p-rotulo">El dinero</p>
          <p className="p-cuenta d-cuenta" aria-label={cifra}>
            {[...cifra].map((c, i) =>
              /\d/.test(c) ? (
                <span key={i} className={`p-digito r${Math.min(i, 11)}`}>
                  <span className={`p-rodillo n${c}`}>
                    {Array.from({ length: 10 }, (_, d) => (
                      <b key={d}>{d}</b>
                    ))}
                  </span>
                </span>
              ) : (
                <span key={i} className="p-signo">
                  {c === " " ? "\u00a0" : c}
                </span>
              ),
            )}
          </p>
          <Palabras texto={caso.dinero.explicacion} clase="d-parrafo d-pequeno" />
          <div className="p-billetes" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i}>€</i>
            ))}
          </div>
        </div>
      ),
    });
  }

  t.push({
    id: "defensa",
    narracion: `Capítulo cinco: la otra versión. ${caso.defensa}`,
    contenido: (
      <div className="d-escena d-dos">
        <div>
          <Capitulo numero={5} titulo="La otra versión" />
          <Palabras texto={caso.defensa} clase="d-parrafo" />
        </div>
        <Balanza />
      </div>
    ),
  });

  t.push({
    id: "estado",
    narracion: `¿En qué punto está? ${estado.etiqueta}. ${estado.explicacion}`,
    contenido: (
      <div className="d-escena d-dos">
        <div>
          <p className="p-rotulo">En qué punto está</p>
          <ol className="p-escalera d-escalera" aria-hidden="true">
            {(["investigado", "pendiente_juicio", "pendiente_sentencia", "condena_recurrible", "condena_firme"] as Estado[]).map((e) => (
              <li key={e} data-activo={e === caso.estado}>
                {ESTADOS[e].etiqueta}
              </li>
            ))}
          </ol>
        </div>
        <div className="d-estado-derecha">
          <div className="d-sello-estado">
            <SelloPeli estado={caso.estado} grande />
          </div>
          <Palabras texto={estado.explicacion} clase="d-parrafo d-pequeno" />
        </div>
      </div>
    ),
  });

  t.push({
    id: "creditos",
    narracion: "Todas las fuentes y los documentos de este caso están en sinbando punto es. Sin Bando: lo bueno y lo malo de todos, con papeles.",
    contenido: (
      <div className="d-escena d-creditos">
        <div>
          <p className="p-rotulo">Fuentes</p>
          <ul>
            {caso.fuentes.map((f) => (
              <li key={f.url}>
                <span>{f.tipo === "oficial" ? "Documento oficial" : "Prensa"}</span>
                {f.titulo}
              </li>
            ))}
          </ul>
          <p className="d-nota">Documentos mostrados: recreaciones. Revisado el {fechaLarga(caso.actualizado)}.</p>
        </div>
        <div className="d-firma">
          <p className="p-marca-final">
            <span>Sin</span>Bando
          </p>
          <span className="p-con-papeles">Con papeles</span>
        </div>
      </div>
    ),
  });

  return t;
}

export function PlatoDocumental({ caso, toma, numero, total }: { caso: Caso; toma: Toma; numero: number; total: number }) {
  return (
    <div className="p-plato d-plato" data-toma={toma.id}>
      <div className="p-fondo" aria-hidden="true">
        <div className="p-rejilla" />
        <div className="p-luz" />
      </div>
      <div className="d-franja d-franja-arriba" aria-hidden="true" />
      <div className="d-franja d-franja-abajo" aria-hidden="true" />
      <div className="d-cabecera">
        <span className="p-marca-sb">
          <span>Sin</span>Bando
        </span>
        <span className="d-caso">{caso.titulo}</span>
      </div>
      <div className="d-contenido">{toma.contenido}</div>
      <ol className="p-progreso d-progreso" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} data-hecho={i < numero} data-actual={i === numero} />
        ))}
      </ol>
    </div>
  );
}
