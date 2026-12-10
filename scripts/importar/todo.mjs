// Ejecuta todos los importadores. Lo lanza el cron del servidor cada noche:
//   node scripts/importar/todo.mjs >> logs/importar.log 2>&1
import { guardar, log } from "./comun.mjs";
import * as congreso from "./congreso.mjs";
import * as senado from "./senado.mjs";
import * as municipios from "./municipios.mjs";
import * as autonomicos from "./autonomicos.mjs";
import * as contratos from "./contratos.mjs";

const inicio = Date.now();
const estado = {};
for (const [nombre, modulo] of [["congreso", congreso], ["senado", senado], ["municipios", municipios], ["autonomicos", autonomicos], ["contratos", contratos]]) {
  const antes = process.exitCode;
  process.exitCode = 0;
  log(`== ${nombre} ==`);
  await modulo.todo();
  estado[nombre] = { ok: !process.exitCode, fecha: new Date().toISOString() };
  process.exitCode = process.exitCode || antes;
}
await guardar("estado.json", { ...estado, duracionSegundos: Math.round((Date.now() - inicio) / 1000) });
log(`Terminado en ${Math.round((Date.now() - inicio) / 1000)} s`);
