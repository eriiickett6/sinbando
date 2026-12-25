// Gobierno en funciones a 25 de diciembre de 2026 (lamoncloa.gob.es) y su sueldo de 2026: doce pagas, sin extras.
export type Rango = "presidente" | "vicepresidente" | "ministro";
export const SUELDO_GOBIERNO: Record<Rango, number> = { presidente: 96921.84, vicepresidente: 91097.04, ministro: 85513.32 };
export const mesGobierno = (r: Rango) => Math.round((SUELDO_GOBIERNO[r] / 12) * 100) / 100;

export interface MiembroGobierno { nombre: string; cargo: string; rango: Rango; partido: string; diputado?: string; senador?: string }
export const GOBIERNO: MiembroGobierno[] = [
  { nombre: "Pedro Sánchez Pérez-Castejón", cargo: "Presidente del Gobierno", rango: "presidente", partido: "PSOE" },
  { nombre: "Carlos Cuerpo Caballero", cargo: "Vicepresidente primero y ministro de Economía, Comercio y Empresa. Lleva también Transportes", rango: "vicepresidente", partido: "PSOE" },
  { nombre: "Yolanda Díaz Pérez", cargo: "Vicepresidenta segunda y ministra de Trabajo y Economía Social", rango: "vicepresidente", partido: "Sumar" },
  { nombre: "Sara Aagesen Muñoz", cargo: "Vicepresidenta tercera y ministra para la Transición Ecológica y el Reto Demográfico", rango: "vicepresidente", partido: "PSOE" },
  { nombre: "José Manuel Albares Bueno", cargo: "Ministro de Asuntos Exteriores, Unión Europea y Cooperación", rango: "ministro", partido: "PSOE", diputado: "jose-manuel-albares-bueno" },
  { nombre: "Félix Bolaños García", cargo: "Ministro de la Presidencia, Justicia y Relaciones con las Cortes", rango: "ministro", partido: "PSOE", diputado: "felix-bolanos" },
  { nombre: "Margarita Robles Fernández", cargo: "Ministra de Defensa", rango: "ministro", partido: "PSOE", diputado: "margarita-robles" },
  { nombre: "Arcadi España García", cargo: "Ministro de Hacienda", rango: "ministro", partido: "PSOE", diputado: "arcadi-espana-garcia" },
  { nombre: "Fernando Grande-Marlaska Gómez", cargo: "Ministro del Interior", rango: "ministro", partido: "PSOE" },
  { nombre: "Milagros Tolón Jaime", cargo: "Ministra de Educación, Formación Profesional y Deportes", rango: "ministro", partido: "PSOE", diputado: "milagros-tolon-jaime" },
  { nombre: "Jordi Hereu Boher", cargo: "Ministro de Industria y Turismo", rango: "ministro", partido: "PSOE", diputado: "jordi-hereu-boher" },
  { nombre: "Luis Planas Puchades", cargo: "Ministro de Agricultura, Pesca y Alimentación", rango: "ministro", partido: "PSOE" },
  { nombre: "Ángel Víctor Torres Pérez", cargo: "Ministro de Política Territorial y Memoria Democrática", rango: "ministro", partido: "PSOE", senador: "angel-victor-torres" },
  { nombre: "Isabel Rodríguez García", cargo: "Ministra de Vivienda y Agenda Urbana", rango: "ministro", partido: "PSOE", diputado: "isabel-rodriguez-garcia" },
  { nombre: "Ernest Urtasun Domènech", cargo: "Ministro de Cultura", rango: "ministro", partido: "Sumar" },
  { nombre: "Mónica García Gómez", cargo: "Ministra de Sanidad", rango: "ministro", partido: "Más Madrid" },
  { nombre: "Pablo Bustinduy Amador", cargo: "Ministro de Derechos Sociales, Consumo y Agenda 2030", rango: "ministro", partido: "Sumar" },
  { nombre: "Diana Morant Ripoll", cargo: "Ministra de Ciencia, Innovación y Universidades", rango: "ministro", partido: "PSOE" },
  { nombre: "Ana Redondo García", cargo: "Ministra de Igualdad", rango: "ministro", partido: "PSOE", diputado: "ana-redondo" },
  { nombre: "Elma Saiz Delgado", cargo: "Ministra de Inclusión, Seguridad Social y Migraciones, y portavoz del Gobierno", rango: "ministro", partido: "PSOE", diputado: "elma-saiz-delgado" },
  { nombre: "Óscar López Águeda", cargo: "Ministro para la Transformación Digital y de la Función Pública", rango: "ministro", partido: "PSOE" },
  { nombre: "Sira Rego", cargo: "Ministra de Juventud e Infancia", rango: "ministro", partido: "IU" },
];
export const ministroDiputado = (slug: string) => GOBIERNO.find((g) => g.diputado === slug);
export const ministroSenador = (slug: string) => GOBIERNO.find((g) => g.senador === slug);

export const FUENTES_GOBIERNO = [
  { titulo: "Composición del Gobierno (La Moncloa)", url: "https://www.lamoncloa.gob.es/gobierno/composiciondelgobierno/paginas/index.aspx" },
  { titulo: "Sueldos de 2026 en la Presidencia del Gobierno (Política Electoral, con la tabla de Presupuestos)", url: "https://www.politicaelectoral.com/es/espana/instituciones/presidencia-del-gobierno" },
];
