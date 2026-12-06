import { ESTADOS } from "@/lib/estado";
import { fechaLarga } from "@/lib/formato";
import { nombresPartidos, partidoPorSlug } from "@/lib/consultas";
import type { Caso, Estado } from "@/lib/types";

// Escenas del vídeo para redes (1080x1920). Cada escena lleva su texto de narración.
// Las animaciones viven en app/pelicula.css y duran como mucho ANIMACION segundos.

export const ANIMACION = 3.6;

export interface Toma {
  id: string;
  narracion: string;
  contenido: React.ReactNode;
}

const COLOR: Record<Estado, string> = {
  condena_firme: "#ff6b6b",
  condena_supremo: "#ff7aa8",
  condena_recurrible: "#ffa45c",
  anulada_parcial: "#f2c94c",
  pendiente_sentencia: "#8db4ff",
  pendiente_juicio: "#9cc3f0",
  investigado: "#c3cad6",
  sancion_administrativa: "#c3a6ff",
  sobreseido: "#b9c6bd",
  absuelto: "#6fdc9a",
  archivado: "#6fdc9a",
};

export function SelloPeli({ estado, grande = false }: { estado: Estado; grande?: boolean }) {
  return (
    <span className={grande ? "p-sello p-sello-grande" : "p-sello"} data-estado={estado}>
      {ESTADOS[estado].etiqueta}
    </span>
  );
}

export function iniciales(nombre: string) {
  const partes = nombre.replace(/^(Partido|Convergència)\s/, "").split(/\s+/).filter((p) => /^[A-ZÁÉÍÓÚÑ]/.test(p));
  return (partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "");
}

// Texto que aparece palabra a palabra; los números se marcan con rotulador
export function Palabras({ texto, clase = "" }: { texto: string; clase?: string }) {
  const palabras = texto.split(/\s+/);
  return (
    <p className={`p-palabras ${clase}`}>
      {palabras.map((p, i) => (
        <span key={i} className={`p-w w${Math.min(i, 79)}${/\d/.test(p) ? " p-marca" : ""}`}>
          {p}{" "}
        </span>
      ))}
    </p>
  );
}

function Cabecera({ caso }: { caso: Caso }) {
  return (
    <div className="p-cabecera">
      <span className="p-marca-sb">
        <span>Sin</span>Bando
      </span>
      <span className="p-etiqueta-caso">{nombresPartidos(caso.partidos)}</span>
    </div>
  );
}

export function tomasDeCaso(caso: Caso): Toma[] {
  const tomas: Toma[] = [];
  const estado = ESTADOS[caso.estado];
  const tribunal = caso.tribunal.split(" (")[0];
  const frase = caso.probado[0] ?? caso.resumen[1] ?? caso.resumen[0];
  const fuente = caso.fuentes.find((f) => f.tipo === "oficial") ?? caso.fuentes[0];

  tomas.push({
    id: "portada",
    narracion: `${caso.titulo}. ${estado.etiqueta}.`,
    contenido: (
      <div className="p-escena p-portada">
        <div className="p-carpeta">
          <div className="p-carpeta-pestana">Expediente</div>
          <div className="p-carpeta-cuerpo">
            <p className="p-ante">{caso.periodo}</p>
            <h1 className="p-titulo">{caso.titulo}</h1>
            <p className="p-ante">{tribunal}</p>
          </div>
        </div>
        <div className="p-sello-centro">
          <SelloPeli estado={caso.estado} grande />
        </div>
        <div className="p-polvo" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
    ),
  });

  tomas.push({
    id: "que-paso",
    narracion: caso.entradilla,
    contenido: (
      <div className="p-escena p-texto">
        <p className="p-rotulo">Qué pasó</p>
        <Palabras texto={caso.entradilla} />
      </div>
    ),
  });

  tomas.push({
    id: "documento",
    narracion: frase,
    contenido: (
      <div className="p-escena p-documento">
        <p className="p-rotulo">Lo que consta</p>
        <div className="p-hoja">
          <div className="p-hoja-cabeza">
            <strong>{tribunal}</strong>
            <span>Recreación del documento</span>
          </div>
          <div className="p-lineas" aria-hidden="true">
            <i /><i /><i /><i />
          </div>
          <div className="p-frase-caja">
            <p className="p-frase">
              <span className="p-subrayado">{frase}</span>
            </p>
            <svg className="p-circulo" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">
              <ellipse cx="200" cy="70" rx="196" ry="66" />
            </svg>
          </div>
          <div className="p-lineas" aria-hidden="true">
            <i /><i /><i />
          </div>
          <div className="p-hoja-sello">
            <SelloPeli estado={caso.estado} />
          </div>
        </div>
        {fuente && <p className="p-fuente">Original: {fuente.titulo}</p>}
      </div>
    ),
  });

  const implicados = caso.personas.slice(0, 3);
  const partido = partidoPorSlug(caso.partidos[0]);
  tomas.push({
    id: "trama",
    narracion: `Implicados: ${implicados.map((p) => p.nombre).join(", ")}. ${caso.relacionPartido}`,
    contenido: (
      <div className="p-escena p-trama">
        <p className="p-rotulo">Cómo encaja todo</p>
        <div className="p-diagrama">
          <ul className="p-nodos-arriba">
            {implicados.map((p) => (
              <li key={p.nombre} className="p-nodo">
                <span className="p-avatar" data-estado={p.estado}>
                  {iniciales(p.nombre)}
                </span>
                <strong>{p.nombre}</strong>
              </li>
            ))}
          </ul>
          <svg className="p-flechas" viewBox="0 0 960 420" aria-hidden="true">
            <defs>
              <marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#8db4ff" />
              </marker>
            </defs>
            {implicados.map((_, i) => {
              const x = implicados.length === 1 ? 480 : 160 + (i * 640) / (implicados.length - 1);
              return <path key={i} className={`p-flecha f${i}`} d={`M${x} 10 C ${x} 160, 480 120, 480 300`} markerEnd="url(#punta)" />;
            })}
            {caso.dinero && (
              <g className="p-monedas">
                <circle className="p-moneda m0" r="18" cx="480" cy="300" />
                <circle className="p-moneda m1" r="18" cx="480" cy="300" />
              </g>
            )}
          </svg>
          <div className="p-nodo-central">
            <span>{caso.titulo}</span>
          </div>
          <svg className="p-flecha-abajo" viewBox="0 0 40 160" aria-hidden="true">
            <path className="p-flecha f3" d="M20 0 L20 140" markerEnd="url(#punta)" />
          </svg>
          <div className="p-nodo-partido">
            <strong>{partido?.siglas ?? nombresPartidos(caso.partidos)}</strong>
            <span>{caso.relacionPartido}</span>
          </div>
        </div>
      </div>
    ),
  });

  const personas = caso.personas.slice(0, 3);
  tomas.push({
    id: "personas",
    narracion: personas.map((p) => `${p.nombre}: ${p.detalle}`).join(" "),
    contenido: (
      <div className="p-escena p-personas">
        <p className="p-rotulo">Quién es quién</p>
        <ul>
          {personas.map((p) => (
            <li key={p.nombre}>
              <span className="p-avatar" data-estado={p.estado}>
                {iniciales(p.nombre)}
              </span>
              <div>
                <strong>{p.nombre}</strong>
                <em>{p.papel}</em>
                <span>{p.detalle}</span>
              </div>
              <SelloPeli estado={p.estado} />
            </li>
          ))}
        </ul>
      </div>
    ),
  });

  const hitos = caso.hitos.slice(-3);
  tomas.push({
    id: "cronologia",
    narracion: hitos.map((h) => `En ${fechaLarga(h.fecha)}: ${h.texto}`).join(" "),
    contenido: (
      <div className="p-escena p-crono">
        <p className="p-rotulo">Cómo ha ido</p>
        <ol>
          {hitos.map((h) => (
            <li key={h.fecha + h.texto}>
              <time>{fechaLarga(h.fecha)}</time>
              <span>{h.texto}</span>
            </li>
          ))}
        </ol>
        <div className="p-cabezal" aria-hidden="true" />
      </div>
    ),
  });

  if (caso.dinero) {
    const cifra = caso.dinero.cifra;
    tomas.push({
      id: "dinero",
      narracion: `El dinero: ${cifra}. ${caso.dinero.explicacion}`,
      contenido: (
        <div className="p-escena p-dinero">
          <p className="p-rotulo">El dinero</p>
          <p className="p-cuenta" aria-label={cifra}>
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
          <Palabras texto={caso.dinero.explicacion} clase="p-medio" />
          <div className="p-billetes" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i}>€</i>
            ))}
          </div>
        </div>
      ),
    });
  }

  tomas.push({
    id: "estado",
    narracion: `¿En qué punto está? ${estado.etiqueta}. ${estado.explicacion}`,
    contenido: (
      <div className="p-escena p-estado">
        <p className="p-rotulo">En qué punto está</p>
        <ol className="p-escalera" aria-hidden="true">
          {(["investigado", "pendiente_juicio", "pendiente_sentencia", "condena_recurrible", "condena_firme"] as Estado[]).map((e) => (
            <li key={e} data-activo={e === caso.estado}>
              {ESTADOS[e].etiqueta}
            </li>
          ))}
        </ol>
        <div className="p-sello-centro">
          <SelloPeli estado={caso.estado} grande />
        </div>
        <Palabras texto={estado.explicacion} clase="p-medio" />
      </div>
    ),
  });

  tomas.push({
    id: "otra-version",
    narracion: `La otra versión. ${caso.defensa}`,
    contenido: (
      <div className="p-escena p-texto p-cita">
        <svg className="p-balanza" viewBox="0 0 200 140" aria-hidden="true">
          <path d="M100 10 V130 M60 130 H140" />
          <g className="p-brazo">
            <path d="M20 40 H180" />
            <path d="M20 40 L5 80 H35 Z M180 40 L165 80 H195 Z" />
          </g>
        </svg>
        <p className="p-rotulo">La otra versión</p>
        <Palabras texto={caso.defensa} />
      </div>
    ),
  });

  tomas.push({
    id: "cierre",
    narracion: "La ficha completa, con todos los documentos, en el enlace del perfil. Sin Bando: lo bueno y lo malo de todos, con papeles.",
    contenido: (
      <div className="p-escena p-cierre">
        <div className="p-flecha-arriba" aria-hidden="true">
          <svg viewBox="0 0 60 80">
            <path d="M30 75 V10 M8 30 L30 8 L52 30" />
          </svg>
        </div>
        <p className="p-grande">La ficha completa y los documentos, en el enlace del perfil</p>
        <p className="p-marca-final">
          <span>Sin</span>Bando
        </p>
        <span className="p-con-papeles">Con papeles</span>
      </div>
    ),
  });

  return tomas;
}

export function Plato({ caso, toma, numero, total }: { caso: Caso; toma: Toma; numero: number; total: number }) {
  return (
    <div className="p-plato" data-toma={toma.id}>
      <div className="p-fondo" aria-hidden="true">
        <div className="p-rejilla" />
        <div className="p-luz" />
      </div>
      <Cabecera caso={caso} />
      <div className="p-contenido">{toma.contenido}</div>
      <ol className="p-progreso" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} data-hecho={i < numero} data-actual={i === numero} />
        ))}
      </ol>
    </div>
  );
}

export { COLOR as COLOR_PELICULA };
