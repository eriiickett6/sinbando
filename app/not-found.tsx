import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="contenedor pagina prosa">
      <h1>Esta página no existe</h1>
      <p>
        Puede que el enlace esté mal escrito o que el caso haya cambiado de dirección. Busca en la{" "}
        <Link href="/casos">lista de casos</Link> o vuelve a la <Link href="/">portada</Link>.
      </p>
    </div>
  );
}
