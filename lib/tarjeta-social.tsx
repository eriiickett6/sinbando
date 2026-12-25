import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

const leer = (r: string) => readFileSync(path.join(process.cwd(), "lib/fuentes", r));
export const TALLA = { width: 1200, height: 630 };

/** Imagen que se ve al compartir un enlace en WhatsApp, X, etc. */
export function tarjeta({ titulo, pie, sello, color = "#f2b705" }: { titulo: string; pie: string; sello?: string; color?: string }) {
  const tam = titulo.length > 90 ? 56 : titulo.length > 55 ? 66 : 82;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e1a2c", color: "#fff", padding: "64px 72px", fontFamily: "Literata" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 40 }}>
          <span>SinBando</span>
          {sello ? <span style={{ fontFamily: "Public Sans", fontSize: 28, background: color, color: color === "#f2b705" ? "#0e1a2c" : "#fff", padding: "10px 22px", borderRadius: 8 }}>{sello}</span> : <span />}
        </div>
        <div style={{ display: "flex", fontSize: tam, lineHeight: 1.12 }}>{titulo}</div>
        <div style={{ display: "flex", fontFamily: "Public Sans", fontSize: 30, color: "#a9b6c9", borderTop: `6px solid ${color}`, paddingTop: 22 }}>{pie}</div>
      </div>
    ),
    { ...TALLA, fonts: [{ name: "Literata", data: leer("Literata-Bold.ttf"), weight: 700 }, { name: "Public Sans", data: leer("PublicSans-SemiBold.ttf"), weight: 600 }] },
  );
}

export function icono(lado: number) {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e1a2c", color: "#fff", fontFamily: "Literata", fontSize: lado * 0.56 }}>
      S<span style={{ color: "#f2b705" }}>B</span>
    </div>,
    { width: lado, height: lado, fonts: [{ name: "Literata", data: leer("Literata-Bold.ttf"), weight: 700 }] },
  );
}
