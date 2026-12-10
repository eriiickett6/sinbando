import "server-only";
import { casoPorSlug, partidoPorSlug } from "@/lib/consultas";
import { ciudadConDistritos } from "@/lib/data/distritos";
import { municipioPorId, votacionCongreso } from "@/lib/datos";
import { noticia } from "@/lib/noticias";
import { clienteServicio } from "@/lib/sesion";

// Cada cosa de la web sobre la que se puede opinar y comentar tiene una clave de hilo:
// noticias: su slug; caso-<slug>; partido-<slug>; vot-<id>; mun-<ine>; dist-<ine>-<slug>; foro-<uuid>.
export const CLAVE = /^[a-z0-9-]{3,100}$/;

export interface Hilo {
  titulo: string;
  ruta: string;
}

export async function resolverHilo(clave: string): Promise<Hilo | null> {
  if (!CLAVE.test(clave)) return null;
  const [tipo, ...resto] = clave.split("-");
  const valor = resto.join("-");
  switch (tipo) {
    case "caso": {
      const c = casoPorSlug(valor);
      return c ? { titulo: c.titulo, ruta: `/casos/${c.slug}` } : null;
    }
    case "partido": {
      const p = partidoPorSlug(valor);
      return p ? { titulo: p.nombre, ruta: `/partidos/${p.slug}` } : null;
    }
    case "vot": {
      const id = valor.toUpperCase();
      const v = votacionCongreso(id);
      return v ? { titulo: v.resumen.titulo || v.resumen.encabezado, ruta: `/votaciones/${id}` } : null;
    }
    case "mun": {
      const m = municipioPorId(valor);
      return m ? { titulo: `Ayuntamiento de ${m.nombre}`, ruta: `/municipios/${valor}` } : null;
    }
    case "dist": {
      const [ine, ...s] = resto;
      const ciudad = ciudadConDistritos(ine);
      const d = ciudad?.distritos.find((x) => x.slug === s.join("-"));
      return ciudad && d ? { titulo: `${d.nombre} (${ciudad.ciudad})`, ruta: `/municipios/${ine}/distritos/${d.slug}` } : null;
    }
    case "foro": {
      const sb = clienteServicio();
      if (!sb || !/^[0-9a-f-]{36}$/.test(valor)) return null;
      const { data } = await sb.from("foro_hilos").select("titulo, estado").eq("id", valor).maybeSingle();
      return data && data.estado === "visible" ? { titulo: data.titulo, ruta: `/foro/hilo/${valor}` } : null;
    }
    default: {
      const n = noticia(clave);
      return n && n.estado === "publicada" ? { titulo: n.titulo, ruta: `/noticias/${n.slug}` } : null;
    }
  }
}
