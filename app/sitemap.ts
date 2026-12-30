import type { MetadataRoute } from "next";
import { recuentoPorEstado } from "@/lib/consultas";
import { CASOS } from "@/lib/data/casos";
import { CIUDADES_DISTRITOS } from "@/lib/data/distritos";
import { GLOSARIO } from "@/lib/data/glosario";
import { PARLAMENTOS } from "@/lib/data/gobiernos";
import { PARTIDOS } from "@/lib/data/partidos";
import { contratosMunicipales, idMunicipio, municipios, votacionesCongreso } from "@/lib/datos";
import { diputados } from "@/lib/diputados";
import { senadoXVI } from "@/lib/senadores";
import { CATEGORIAS_FORO } from "@/lib/foro";
import { hilosForo } from "@/lib/foro-datos";
import { noticiasPublicadas } from "@/lib/noticias";
import { clienteServicio } from "@/lib/sesion";
import { TITULAR } from "@/lib/monetizacion";
import { SITE } from "@/lib/site";
import { paraBuscadores } from "@/lib/votaciones";

export const dynamic = "force-dynamic";

const FIJAS = ["", "/noticias", "/casos", "/guias", "/pactometro", "/como-se-elige-presidente", "/mocion-de-censura", "/diccionario", "/como-funciona", "/test", "/programas", "/partidos", "/personas", "/dinero", "/videos", "/documentales", "/investidura-feijoo", "/negociacion", "/gobiernos", "/pactos", "/comunidades", "/congreso", "/sueldo-diputados", "/sueldos", "/senado", "/parlamentos", "/votaciones", "/leyes", "/municipios", "/documentos", ...(clienteServicio() ? ["/foro", "/normas"] : []), ...(TITULAR ? ["/miembros", "/anunciate"] : []), "/metodologia", "/financiacion"];

// Solo entran páginas con contenido propio. Los municipios sin cargos ni contratos no se envían: a Google le parecerían páginas vacías.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (ruta: string, lastModified?: string) => ({ url: `${SITE.url}${ruta}`, ...(lastModified ? { lastModified } : {}) });
  const contratos = contratosMunicipales()?.municipios ?? {};
  const conContenido = (municipios()?.municipios ?? []).filter((m) => m.cargos.length > 0 || (m.ine && contratos[m.ine]?.length) || CIUDADES_DISTRITOS.some((c) => c.ine === m.ine));
  const hilos = (await hilosForo(undefined, 1000).catch(() => null)) ?? [];
  return [
    ...FIJAS.map((r) => u(r)),
    ...noticiasPublicadas().slice(0, 2000).map((n) => u(`/noticias/${n.slug}`, n.publicada ?? n.creada)),
    ...CASOS.map((c) => u(`/casos/${c.slug}`, c.actualizado)),
    ...recuentoPorEstado().map((r) => u(`/casos/estado/${r.estado.replace(/_/g, "-")}`)),
    ...PARTIDOS.map((p) => u(`/partidos/${p.slug}`)),
    ...GLOSARIO.map((t) => u(`/diccionario/${t.slug}`)),
    ...diputados().lista.map((d) => u(`/congreso/${d.slug}`)),
    ...senadoXVI().lista.map((s) => u(`/senado/${s.slug}`)),
    ...PARLAMENTOS.map((p) => u(`/parlamentos/${p.comunidad}`)),
    ...(votacionesCongreso()?.votaciones ?? []).filter(paraBuscadores).map((v) => u(`/votaciones/${v.id}`, v.fecha)),
    ...conContenido.map((m) => u(`/municipios/${idMunicipio(m)}`)),
    ...CIUDADES_DISTRITOS.flatMap((c) => c.distritos.filter((d) => d.detalle).map((d) => u(`/municipios/${c.ine}/distritos/${d.slug}`))),
    ...CATEGORIAS_FORO.filter((c) => hilos.some((h) => h.categoria === c.slug)).map((c) => u(`/foro/${c.slug}`)),
    ...hilos.map((h) => u(`/foro/hilo/${h.id}`, h.ultima)),
  ];
}
