import { Sello } from "./Sello";
import { ESTADOS } from "@/lib/estado";
import { fechaLarga } from "@/lib/formato";
import { nombresPartidos } from "@/lib/consultas";
import type { Caso } from "@/lib/types";
import { SITE } from "@/lib/site";

export interface Escena {
  id: string;
  duracion: number; // segundos
  titulo: string;
  contenido: React.ReactNode;
}

const dominio = SITE.url.replace(/^https?:\/\//, "");

// Las escenas del vídeo explicativo de un caso. Se usan en el reproductor de la web y para grabar el MP4.
export function escenasDeCaso(caso: Caso, formato: "web" | "redes" = "web"): Escena[] {
  const escenas: Escena[] = [];

  escenas.push({
    id: "portada",
    duracion: 4.5,
    titulo: "Portada",
    contenido: (
      <div className="esc esc-portada">
        <p className="esc-antetitulo">{nombresPartidos(caso.partidos)}, {caso.periodo.toLowerCase()}</p>
        <h2 className="esc-titulo">{caso.titulo}</h2>
        <div className="esc-sello">
          <Sello estado={caso.estado} grande />
        </div>
        <p className="esc-pie">{caso.tribunal}</p>
      </div>
    ),
  });

  escenas.push({
    id: "que-paso",
    duracion: 7,
    titulo: "Qué pasó",
    contenido: (
      <div className="esc esc-texto">
        <p className="esc-etiqueta">Qué pasó</p>
        <p className="esc-grande">{caso.entradilla}</p>
      </div>
    ),
  });

  escenas.push({
    id: "personas",
    duracion: 7,
    titulo: "Personas",
    contenido: (
      <div className="esc esc-personas">
        <p className="esc-etiqueta">Quién es quién</p>
        <ul>
          {caso.personas.slice(0, 4).map((p) => (
            <li key={p.nombre}>
              <div>
                <strong>{p.nombre}</strong>
                <span>{p.detalle}</span>
              </div>
              <Sello estado={p.estado} />
            </li>
          ))}
        </ul>
      </div>
    ),
  });

  escenas.push({
    id: "cronologia",
    duracion: 7,
    titulo: "Cronología",
    contenido: (
      <div className="esc esc-cronologia">
        <p className="esc-etiqueta">Cómo ha ido</p>
        <ol>
          {caso.hitos.slice(-4).map((h) => (
            <li key={h.fecha + h.texto}>
              <time dateTime={h.fecha}>{fechaLarga(h.fecha)}</time>
              <span>{h.texto}</span>
            </li>
          ))}
        </ol>
      </div>
    ),
  });

  if (caso.dinero) {
    escenas.push({
      id: "dinero",
      duracion: 5,
      titulo: "Dinero",
      contenido: (
        <div className="esc esc-dinero">
          <p className="esc-etiqueta">El dinero</p>
          <p className="esc-cifra">{caso.dinero.cifra}</p>
          <p className="esc-medio">{caso.dinero.explicacion}</p>
        </div>
      ),
    });
  }

  escenas.push({
    id: "estado",
    duracion: 5.5,
    titulo: "En qué punto está",
    contenido: (
      <div className="esc esc-estado">
        <p className="esc-etiqueta">En qué punto está</p>
        <div className="esc-sello">
          <Sello estado={caso.estado} grande />
        </div>
        <p className="esc-medio">{ESTADOS[caso.estado].explicacion}</p>
      </div>
    ),
  });

  escenas.push({
    id: "otra-version",
    duracion: 6,
    titulo: "La otra versión",
    contenido: (
      <div className="esc esc-texto esc-cita">
        <p className="esc-etiqueta">La otra versión</p>
        <p className="esc-grande">{caso.defensa}</p>
      </div>
    ),
  });

  escenas.push({
    id: "cierre",
    duracion: 4.5,
    titulo: "Cierre",
    contenido: (
      <div className="esc esc-cierre">
        <p className="esc-marca">
          <span>Sin</span>Bando
        </p>
        <p className="esc-grande">
          {formato === "redes" ? "La ficha completa y los documentos, en el enlace del perfil" : "La ficha completa y los documentos, aquí debajo"}
        </p>
        {formato === "web" && <p className="esc-url">{dominio}/casos/{caso.slug}</p>}
        <p className="esc-pie">
          {caso.fuentes.length} fuentes, revisado el {fechaLarga(caso.actualizado)}
        </p>
      </div>
    ),
  });

  return escenas;
}

export function Escenario({ escena, numero, total }: { escena: Escena; numero: number; total: number }) {
  return (
    <div className="escenario-fondo">
      <div className="escenario-marca" aria-hidden="true">
        <span>Sin</span>Bando
      </div>
      <ol className="escenario-pasos" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} data-hecho={i < numero} data-actual={i === numero} />
        ))}
      </ol>
      <div className="escenario-contenido" key={escena.id}>
        {escena.contenido}
      </div>
    </div>
  );
}
