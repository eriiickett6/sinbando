import type { Metadata } from "next";
import Link from "next/link";
import { documentosOficiales } from "@/lib/documentos";

export const metadata: Metadata = {
  title: "Documentos oficiales",
  description: "Sentencias, notas de los tribunales, BOE y datos del Banco de España en los que se basan las fichas.",
};

function tamaño(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function Documentos() {
  const docs = documentosOficiales();
  const copias = docs.filter((d) => d.copia).length;
  const organismos = [...new Set(docs.map((d) => d.organismo))];

  return (
    <div className="contenedor pagina">
      <header className="pagina-cabeza">
        <h1>Documentos oficiales</h1>
        <p>
          {docs.length} documentos públicos de tribunales y organismos oficiales en los que se basan las fichas.
          {copias > 0 && ` Guardamos una copia de ${copias} de ellos con su huella digital, por si el original cambia de dirección.`}
        </p>
      </header>

      {organismos.map((o, i) => (
        <section key={o} className="seccion-docs" aria-labelledby={`org-${i}`}>
          <h2 id={`org-${i}`}>{o}</h2>
          <ul className="documentos">
            {docs
              .filter((d) => d.organismo === o)
              .map((d) => (
                <li key={d.url} className="documento">
                  <div className="documento-icono" aria-hidden="true">
                    {d.formato === "PDF" ? "PDF" : "WEB"}
                  </div>
                  <div className="documento-texto">
                    <a href={d.url} rel="noopener noreferrer nofollow" target="_blank">
                      {d.titulo}
                      <span className="sr"> (se abre en otra pestaña)</span>
                    </a>
                    {d.casos.length > 0 && (
                      <p>
                        Se usa en:{" "}
                        {d.casos.map((c, i) => (
                          <span key={c.slug}>
                            {i > 0 && ", "}
                            <Link href={`/casos/${c.slug}`}>{c.titulo}</Link>
                          </span>
                        ))}
                      </p>
                    )}
                    {d.copia && (
                      <p className="documento-copia">
                        <a href={d.copia.href} type="application/pdf" download>
                          Descargar la copia guardada en Sin Bando
                        </a>{" "}
                        ({tamaño(d.copia.bytes)}, descargada el {d.copia.descargado}). Huella SHA-256:{" "}
                        <code title={d.copia.sha256}>{d.copia.sha256.slice(0, 16)}</code>
                      </p>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <p className="aviso">
        Todos estos documentos son públicos. Las sentencias completas se pueden consultar en el buscador del{" "}
        <a href="https://www.poderjudicial.es/search/indexAN.jsp" rel="noopener noreferrer nofollow">
          CENDOJ
        </a>
        , que anonimiza los datos personales. La huella SHA-256 permite comprobar que nuestra copia es idéntica a la que
        descargamos.
      </p>
    </div>
  );
}
