import { JsonLd, preguntas } from "./JsonLd";

/** Preguntas frecuentes a la vista y en datos estructurados, con el mismo texto. */
export function Preguntas({ lista, titulo = "Preguntas frecuentes" }: { lista: { p: string; r: string }[]; titulo?: string }) {
  return (
    <section className="bloque" aria-labelledby="t-faq">
      <h2 id="t-faq">{titulo}</h2>
      {lista.map((q) => (
        <details key={q.p} className="pregunta">
          <summary>{q.p}</summary>
          <p>{q.r}</p>
        </details>
      ))}
      <JsonLd datos={preguntas(lista)} />
    </section>
  );
}
