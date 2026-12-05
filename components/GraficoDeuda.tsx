import { DEUDA_CCAA, DEUDA_TOTAL } from "@/lib/data/deuda";
import { numero } from "@/lib/formato";

// Gráfico de barras en SVG generado en el servidor: sin JavaScript en el navegador.
// Hay dos versiones: ancha (etiqueta a la izquierda) y estrecha para móvil (etiqueta encima de la barra).
export function GraficoDeuda() {
  const filas = [...DEUDA_CCAA].sort((a, b) => b.pctPib - a.pctPib);
  const mayor = filas[0];
  const limite = DEUDA_TOTAL.limiteLegalPct;
  const maximo = 45;
  const descripcion = `${filas.map((f) => `${f.ccaa}: ${numero(f.pctPib, 1)} %`).join(". ")}. Límite legal: ${limite} %.`;
  const clase = (slug: string) => (slug === mayor.slug ? "barra-destacada" : "barra");

  // Versión ancha
  const izq = 170;
  const ancho = 470;
  const alto = 26;
  const sep = 10;
  const arriba = 12;
  const x = (v: number) => izq + (v / maximo) * ancho;
  const altoTotal = arriba + filas.length * (alto + sep) + 30;

  // Versión estrecha
  const anchoM = 300;
  const filaM = 50;
  const xm = (v: number) => (v / maximo) * anchoM;
  const altoM = filas.length * filaM + 34;

  return (
    <figure className="grafico">
      <svg className="grafico-ancho" viewBox={`0 0 720 ${altoTotal}`} role="img" aria-labelledby="gd-t gd-d">
        <title id="gd-t">Deuda de las comunidades autónomas sobre su PIB</title>
        <desc id="gd-d">{descripcion}</desc>
        <line className="limite" x1={x(limite)} x2={x(limite)} y1={arriba - 6} y2={altoTotal - 26} />
        <text className="suave" x={x(limite) - 6} y={altoTotal - 8} textAnchor="end" fontSize="13">
          {`Límite legal, ${limite} %`}
        </text>
        {filas.map((f, i) => {
          const y = arriba + i * (alto + sep);
          return (
            <g key={f.slug}>
              <text x={izq - 10} y={y + alto / 2 + 5} textAnchor="end" fontSize="14">
                {f.ccaa}
              </text>
              <rect className={`${clase(f.slug)} crecer`} x={izq} y={y} width={x(f.pctPib) - izq} height={alto} />
              <text x={Math.max(x(f.pctPib), x(limite)) + 8} y={y + alto / 2 + 5} fontSize="14" fontWeight="600">
                {`${numero(f.pctPib, 1)} %`}
              </text>
            </g>
          );
        })}
      </svg>

      <svg className="grafico-estrecho" viewBox={`0 0 360 ${altoM}`} aria-hidden="true">
        <line className="limite" x1={xm(limite)} x2={xm(limite)} y1={altoM - 30} y2={altoM - 18} />
        <text className="suave" x={xm(limite) + 4} y={altoM - 6} fontSize="12">
          {`Límite legal, ${limite} %`}
        </text>
        {filas.map((f, i) => {
          const y = i * filaM;
          return (
            <g key={f.slug}>
              <text x={0} y={y + 14} fontSize="13">
                {f.ccaa}
              </text>
              <rect className={`${clase(f.slug)} crecer`} x={0} y={y + 20} width={xm(f.pctPib)} height={20} />
              <line className="limite" x1={xm(limite)} x2={xm(limite)} y1={y + 17} y2={y + 43} />
              <text x={Math.max(xm(f.pctPib), xm(limite)) + 6} y={y + 35} fontSize="13" fontWeight="600">
                {`${numero(f.pctPib, 1)} %`}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
