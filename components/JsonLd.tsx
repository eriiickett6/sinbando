import { headers } from "next/headers";
import { SITE } from "@/lib/site";

/** Datos estructurados para buscadores. Se escapa "<" para que nada pueda cerrar la etiqueta. */
export async function JsonLd({ datos }: { datos: object | object[] }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const json = (Array.isArray(datos) ? datos : [datos]).map((d) => ({ "@context": "https://schema.org", ...d }));
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}

export const EDITOR = { "@type": "Organization", "@id": `${SITE.url}/#organizacion`, name: SITE.nombre, url: SITE.url };

export const migas = (pasos: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: pasos.map(([name, ruta], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${ruta}` })),
});

export const preguntas = (lista: { p: string; r: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: lista.map((q) => ({ "@type": "Question", name: q.p, acceptedAnswer: { "@type": "Answer", text: q.r } })),
});
