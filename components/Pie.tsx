import Link from "next/link";
import { Boletin } from "./Boletin";
import { clienteServicio } from "@/lib/sesion";
import { TITULAR } from "@/lib/monetizacion";
import { SITE } from "@/lib/site";
import { fechaLarga } from "@/lib/formato";
import { ultimaActualizacion } from "@/lib/consultas";

export function Pie() {
  const participar = clienteServicio() !== null;
  return (
    <footer className="pie">
      {participar && (
        <div className="contenedor pie-boletin">
          <Boletin variante="pie" />
        </div>
      )}
      <div className="contenedor">
        <div className="pie-marca">
          <Link href="/" className="marca">
            <span>Sin</span>Bando
          </Link>
          <p>{SITE.lema} Última revisión de los casos: {fechaLarga(ultimaActualizacion())}.</p>
        </div>
        <nav aria-labelledby="pie-explora">
          <h2 id="pie-explora">Explora</h2>
          <ul>
            <li><Link href="/noticias">Noticias</Link></li>
            <li><Link href="/casos">Casos de corrupción</Link></li>
            <li><Link href="/dinero">El dinero de la corrupción</Link></li>
            <li><Link href="/videos">Vídeos</Link></li>
            <li><Link href="/documentales">Documentales</Link></li>
            <li><Link href="/personas">Condenados e investigados</Link></li>
            <li><Link href="/partidos">Casos por partido</Link></li>
            <li><Link href="/comunidades">Deuda de las comunidades</Link></li>
            <li><Link href="/pactos">Pactos</Link></li>
            <li><Link href="/investidura-feijoo">Investidura de Feijóo</Link></li>
            <li><Link href="/negociacion">Pacto PP y Vox</Link></li>
            <li><Link href="/programas">Qué te da cada partido</Link></li>
            <li><Link href="/documentos">Documentos oficiales</Link></li>
          </ul>
        </nav>
        <nav aria-label="Instituciones">
          <h2>Instituciones</h2>
          <ul>
            <li><Link href="/gobiernos">Quién gobierna dónde</Link></li>
            <li><Link href="/municipios">Ayuntamientos</Link></li>
            <li><Link href="/congreso">Diputados</Link></li>
            <li><Link href="/sueldos">Cuánto cobran los políticos</Link></li>
            <li><Link href="/creditos-fotos">Autores de las fotos</Link></li>
            <li><Link href="/senado">Senado</Link></li>
            <li><Link href="/parlamentos">Parlamentos autonómicos</Link></li>
            <li><Link href="/votaciones">Qué vota cada partido</Link></li>
            <li><Link href="/leyes">Leyes</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="pie-web">
          <h2 id="pie-web">Sobre la web</h2>
          <ul>
            <li><Link href="/guias">Guías</Link></li>
            <li><Link href="/pactometro">Pactómetro</Link></li>
            <li><Link href="/diccionario">Diccionario</Link></li>
            <li><Link href="/como-funciona">Cómo funciona la justicia</Link></li>
            <li><Link href="/metodologia">Cómo trabajamos</Link></li>
            <li><Link href="/financiacion">Quién nos paga</Link></li>
            <li><Link href="/rectificar">Pedir una rectificación</Link></li>
            {participar && <li><Link href="/normas">Normas de los comentarios</Link></li>}
            {participar && <li><Link href="/cuenta">Tu cuenta</Link></li>}
            {participar && <li><Link href="/foro">Foro</Link></li>}
            {TITULAR && <li><Link href="/miembros">Hazte miembro</Link></li>}
            {TITULAR && <li><Link href="/anunciate">Anúnciate</Link></li>}
          </ul>
        </nav>
        <nav aria-labelledby="pie-legal">
          <h2 id="pie-legal">Legal</h2>
          <ul>
            <li><Link href="/aviso-legal">Aviso legal</Link></li>
            <li><Link href="/privacidad">Privacidad</Link></li>
            <li><a href={`mailto:${SITE.correo}`}>{SITE.correo}</a></li>
          </ul>
        </nav>
      </div>
      <div className="contenedor pie-ia">
        <p>
          Las noticias de la sección Noticias están redactadas con inteligencia artificial (Claude, de Anthropic) a partir de las fuentes
          que se enlazan en cada una. Las automáticas de prensa no se publican hasta que las aprueba una persona.
          Pueden contener errores: manda siempre lo que diga la fuente original. Las fichas de los casos, las guías y los vídeos también se preparan con ayuda de IA a partir de documentos oficiales y prensa enlazada.
        </p>
      </div>
    </footer>
  );
}
