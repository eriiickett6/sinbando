import type { Metadata } from "next";
import { Pactometro } from "@/app/(web)/pactometro/Pactometro";
import { Hemiciclo } from "@/components/Hemiciclo";
import { GRUPOS_3D, MAYORIA } from "@/lib/grupos3d";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Pactómetro", alternates: { canonical: "/pactometro" } };

export default function PactometroIncrustado() {
  return (
    <main>
      <Pactometro grupos={GRUPOS_3D} mayoria={MAYORIA} enlace={`${SITE.url}/pactometro`}><Hemiciclo /></Pactometro>
      <p className="nota"><a href={`${SITE.url}/pactometro`} target="_blank" rel="noopener">Pactómetro de Sin Bando</a>. Generales del 29 de noviembre de 2026.</p>
    </main>
  );
}
