import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Tarjetas } from "@/components/Contexto";
import { TITULAR, PUBLICIDAD_CORREO } from "@/lib/monetizacion";

export const metadata: Metadata = {
  title: "Anúnciate en Sin Bando",
  description: "Llega a lectores interesados en política, instituciones y su ayuntamiento. Formatos y condiciones para anunciantes.",
};

const FORMATOS = [
  { titulo: "Patrocinio del boletín", texto: "Un bloque marcado como patrocinio en el resumen semanal que llega cada viernes." },
  { titulo: "Anuncio en la web", texto: "Espacios en portada, listados y artículos, siempre separados del contenido y con la etiqueta «Publicidad»." },
  { titulo: "Patrocinio de sección", texto: "Tu marca acompaña una sección temática (por ejemplo, Ayuntamientos o Programas) durante un mes." },
  { titulo: "Vídeos", texto: "Mención al inicio de los vídeos verticales y documentales, marcada como patrocinio." },
];

const REGLAS = [
  { titulo: "Nada de partidos", texto: "No publicamos anuncios de partidos políticos, sus fundaciones ni campañas electorales." },
  { titulo: "Nada de gobiernos", texto: "No aceptamos publicidad institucional de gobiernos, comunidades o ayuntamientos." },
  { titulo: "Nada de casos abiertos", texto: "No aceptamos a empresas que aparezcan en un caso abierto de la web mientras siga abierto." },
  { titulo: "El contenido no se toca", texto: "Ningún anunciante puede pedir cambios en fichas, noticias o datos. Si lo intenta, se cancela el acuerdo." },
];

export default function Anunciate() {
  if (!TITULAR) notFound();
  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Anúnciate en Sin Bando</h1>
        <p>
          Lectores que quieren entender qué pasa en el Congreso, en los tribunales y en su ayuntamiento, con datos oficiales. Si tu marca
          encaja con eso, hablemos.
        </p>
      </header>
      <Tarjetas titulo="Formatos" items={FORMATOS} />
      <Tarjetas titulo="Lo que no aceptamos" items={REGLAS} />
      <div className="panel bloque">
        <h2>Contacto</h2>
        <p>
          Escríbenos a <a href={`mailto:${PUBLICIDAD_CORREO}`}>{PUBLICIDAD_CORREO}</a> con tu marca, el formato que te interesa y las fechas. Te
          mandamos audiencia y precios.
        </p>
        <p className="nota">
          Las reglas completas están en <Link href="/financiacion">Quién nos paga</Link>.
        </p>
      </div>
    </div>
  );
}
