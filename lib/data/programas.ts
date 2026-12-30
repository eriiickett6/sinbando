// Programas electorales del 29-N (2026): las medidas que afectan directamente a cada tipo de persona.
// Fuente: el programa completo de PP, PSOE, Vox y Frente Amplio (comprobado el 30-12-2026, con página en `ref`).
// En el resto de partidos, resúmenes publicados por medios y comparadores (se cita uno en cada medida).
// "da": te da dinero, una ayuda, una rebaja o un derecho nuevo. "quita": elimina o recorta algo que tienes hoy,
// o te pone un impuesto o un límite nuevo. No dice si al final te conviene: eso depende de sus efectos.

export type Perfil =
  | "inquilino"
  | "casero"
  | "comprar"
  | "familia"
  | "autonomo"
  | "asalariado"
  | "pensionista"
  | "joven"
  | "rentas-bajas"
  | "extranjero"
  | "rentas-altas";

export const PERFILES: { id: Perfil; texto: string }[] = [
  { id: "inquilino", texto: "Vivo de alquiler" },
  { id: "comprar", texto: "Quiero comprar casa" },
  { id: "casero", texto: "Alquilo un piso a otros" },
  { id: "familia", texto: "Tengo hijos" },
  { id: "autonomo", texto: "Soy autónomo" },
  { id: "asalariado", texto: "Trabajo por cuenta ajena" },
  { id: "joven", texto: "Tengo menos de 35 años" },
  { id: "pensionista", texto: "Soy pensionista o me jubilo pronto" },
  { id: "rentas-bajas", texto: "Cobro poco o estoy en paro" },
  { id: "rentas-altas", texto: "Gano mucho o tengo patrimonio" },
  { id: "extranjero", texto: "Soy extranjero" },
];

export type Efecto = "da" | "quita";

// Relación de la medida con las normas de la Unión Europea.
export type TipoUE = "obligacion" | "permite" | "limita" | "choca";
export const ETIQUETAS_UE: Record<TipoUE, string> = {
  obligacion: "Obligación europea",
  permite: "Lo permite la UE",
  limita: "Depende de normas europeas",
  choca: "Choca con normas europeas",
};
export interface NotaUE {
  tipo: TipoUE;
  texto: string;
  fuente: { titulo: string; url: string };
}

const UE = {
  ivaPymes: {
    tipo: "obligacion",
    texto:
      "Viene de la Directiva (UE) 2020/285, que fija el máximo en 85.000 € y que España tenía que aplicar desde 2025. España es el único país que no la aplica y la Comisión Europea la ha llevado al Tribunal de Justicia de la UE: cualquier Gobierno tendrá que hacerlo.",
    fuente: { titulo: "La Comisión Europea demanda a España por el IVA de las pymes (Fieldfisher)", url: "https://www.fieldfisher.com/es-es/locations/espana/actualidad/comision-europea-demanda-espana-iva-pymes" },
  },
  ivaAlimentos: {
    tipo: "permite",
    texto: "Desde 2022 la directiva europea del IVA permite un tipo cero en hasta siete categorías de primera necesidad, entre ellas los alimentos. Es una opción, no una obligación.",
    fuente: { titulo: "Adopción de los tipos reducidos de IVA de la UE (Sovos)", url: "https://sovos.com/es-es/blog/company/actualizacion-adopcion-de-los-tipos-reducidos-de-iva-de-la-union-europea/" },
  },
  ivaVivienda: {
    tipo: "limita",
    texto:
      "El IVA está armonizado en la UE: los tipos rebajados solo valen para lo que permite la directiva, y el tipo cero se reserva a unas pocas categorías de primera necesidad. La rebaja tendría que encajar en esas normas, y cambiarlas exige unanimidad de los 27.",
    fuente: { titulo: "Qué impuestos quiere suprimir Bruselas en la compra de vivienda (Madrid Informa)", url: "https://madridinforma.eldiario.es/?p=41945" },
  },
  smi: {
    tipo: "permite",
    texto:
      "La directiva europea de salarios mínimos pide que sean «adecuados» y propone como referencia el 60 % del salario mediano o el 50 % del medio, pero el Tribunal de Justicia de la UE anuló en 2025 los criterios obligatorios. La cifra la decide cada país.",
    fuente: { titulo: "Sentencia del TJUE sobre la directiva de salarios mínimos (Supercontable)", url: "https://www.supercontable.com/boletin/G/articulos/sentencia_TJUE_directiva_salarios_minimos_como_afecta_al_smi_en_espana.html" },
  },
  prioridad: {
    tipo: "choca",
    texto:
      "La Comisión Europea ha advertido de que la «prioridad nacional» en vivienda y ayudas puede vulnerar el derecho de la UE: los extranjeros con residencia de larga duración (5 años) y los ciudadanos de otros países de la UE tienen derecho a igualdad de trato.",
    fuente: { titulo: "Bruselas alerta de que la prioridad nacional puede vulnerar la normativa de la UE (Demócrata)", url: "https://www.democrata.es/politica/bruselas-alerta-de-que-la-prioridad-nacional-en-ayudas-y-vivienda-puede-vulnerar-la-normativa-de-la-ue/" },
  },
  reglasFiscales: {
    tipo: "limita",
    texto:
      "Las reglas fiscales europeas fijan cuánto puede crecer cada año el gasto de España, descontadas las subidas o bajadas de impuestos. Una medida de este tamaño obliga a compensarla con menos gasto o más ingresos en otra parte.",
    fuente: { titulo: "Reglas fiscales europeas: cumplimiento y desafíos (CaixaBank Research)", url: "https://www.caixabankresearch.com/es/node/14447/printable/print" },
  },
  pactoVerde: {
    tipo: "choca",
    texto:
      "El Pacto Verde se aplica con leyes europeas que obligan a España: un Gobierno no puede derogarlas por su cuenta, solo intentar cambiarlas en Bruselas. La Agenda 2030, en cambio, no es una ley.",
    fuente: { titulo: "El programa de Vox y la protección climática (Ecoticias)", url: "https://www.ecoticias.com/?p=503945" },
  },
  migracion: {
    tipo: "limita",
    texto:
      "Desde el 12 de junio de 2026 se aplica en toda la UE el Pacto Europeo de Migración y Asilo, con un procedimiento fronterizo de asilo obligatorio. Las medidas sobre asilo y fronteras tienen que encajar en él.",
    fuente: { titulo: "Pacto sobre Migración y Asilo (Consejo de la UE)", url: "https://www.consilium.europa.eu/es/policies/eu-migration-asylum-reform-pact/" },
  },
} satisfies Record<string, NotaUE>;

/** Obligaciones europeas que tendrá que cumplir cualquier Gobierno, gane quien gane. */
export const OBLIGACIONES_UE: { titulo: string; texto: string; fuente: { titulo: string; url: string } }[] = [
  {
    titulo: "Transparencia salarial",
    texto:
      "La Directiva (UE) 2023/970 obliga a dar más información sobre sueldos y a corregir las diferencias entre hombres y mujeres. El plazo para aplicarla acabó el 7 de junio de 2026 y España todavía no lo ha hecho.",
    fuente: { titulo: "Transparencia retributiva: pendiente de adaptación (Fieldfisher)", url: "https://www.fieldfisher.com/es-es/locations/espana/actualidad/directiva-transparencia-retributiva" },
  },
  {
    titulo: "IVA franquiciado para autónomos y pymes",
    texto: "Permite no cobrar ni declarar IVA a quien facture menos de 85.000 €. España debía aplicarlo desde 2025 y la Comisión Europea la ha llevado al Tribunal de Justicia.",
    fuente: UE.ivaPymes.fuente,
  },
  {
    titulo: "Pacto Europeo de Migración y Asilo",
    texto: "Obligatorio en todos los países desde el 12 de junio de 2026: controles de entrada, procedimiento fronterizo de asilo y solidaridad obligatoria entre países.",
    fuente: { titulo: "Claves del Pacto de Migración y Asilo (Maldita)", url: "https://maldita.es/malditateexplica/20260612/claves-nuevo-pacto-migracion-asilo-ue/" },
  },
  {
    titulo: "Reglas fiscales",
    texto: "España tiene un plan pactado con Bruselas para 2025-2028 que limita cuánto puede crecer el gasto cada año. Bajar impuestos o gastar más obliga a cuadrarlo dentro de ese límite.",
    fuente: UE.reglasFiscales.fuente,
  },
  {
    titulo: "Igualdad de trato",
    texto: "Los ciudadanos de la UE y los extranjeros con residencia de larga duración tienen derecho a igual trato en ayudas y vivienda. Limita lo que puede hacer la «prioridad nacional».",
    fuente: UE.prioridad.fuente,
  },
  {
    titulo: "Leyes climáticas europeas",
    texto: "Las normas del Pacto Verde obligan a todos los países mientras no se cambien en Bruselas.",
    fuente: UE.pactoVerde.fuente,
  },
];

export interface Medida {
  partido: string;
  tema: "Vivienda" | "Impuestos" | "Trabajo" | "Autónomos" | "Pensiones" | "Familia" | "Sanidad" | "Educación" | "Inmigración" | "Energía";
  texto: string;
  efectos: Partial<Record<Perfil, Efecto>>;
  fuente: keyof typeof FUENTES;
  /** Dónde está en el programa: «medida 145, p. 53». */
  ref?: string;
  ue?: NotaUE;
}

export const FUENTES = {
  progPP: { titulo: "Programa del PP (PDF)", url: "https://www.democrata.es/elecciones-generales-espana/herramientas/assets/programas-2026/programa-pp-29n-2026.pdf" },
  progPSOE: { titulo: "Programa del PSOE (PDF)", url: "https://www.elindependiente.com/wp-content/uploads/2026/11/PROGRAMAPSOE29N26.pdf" },
  progVox: { titulo: "Programa de Vox (PDF)", url: "https://www.democrata.es/elecciones-generales-espana/herramientas/assets/programas-2026/programa-vox-29n-2026.pdf" },
  progFA: { titulo: "Programa de Frente Amplio (PDF)", url: "https://www.democrata.es/elecciones-generales-espana/herramientas/assets/programas-2026/programa-frente-amplio-29n-2026.pdf" },
  atlantico: { titulo: "Comparador de los programas electorales del 29-N (Atlántico)", url: "https://www.atlantico.net/espana/comparador-programas-electorales-generales-pp-psoe-vox-frente-amplio-bng_1_20261128-4511845.html" },
  tupapeleta: { titulo: "Impuestos, salarios y pensiones: qué propone cada partido (TuPapeleta)", url: "https://tupapeleta.es/propuestas/impuestos-salarios-pensiones/" },
  gestiones: { titulo: "Propuestas laborales 29N (Gestiones Laborales)", url: "https://gestioneslaborales.es/propuestas-laborales-elecciones-generales-2026/" },
  politicheck: { titulo: "Comparador de programas del 29N (Politicheck)", url: "https://politicheck.es/29n-programas" },
  wolorent: { titulo: "Qué proponen los partidos en vivienda (Wolorent)", url: "https://www.wolorent.com/blog/que-proponen-partidos-politicos-vivienda-elecciones-29-noviembre" },
  electomania: { titulo: "Programas electorales 29N: qué propone cada partido (Electomanía)", url: "https://electomania.es/programas-electorales-29n-comparativa/" },
  guia: { titulo: "Qué propone cada partido sobre pensiones (Guía Electoral)", url: "https://guiaelectoral.es/temas/pensiones" },
  infobae: { titulo: "Las propuestas económicas de cada partido para el 29-N (Infobae)", url: "https://www.infobae.com/espana/2026/11/28/vivienda-pensiones-e-impuestos-las-propuestas-economicas-de-cada-partido-para-el-29-n/" },
  datosclaros: { titulo: "Comparador de programas electorales 29N (DatosClaros)", url: "https://www.datosclaros.es/comparador-de-programas-29n/" },
  elboletin: { titulo: "Los programas del 29N enfrentan las propuestas sobre vivienda, impuestos y salarios (El Boletín)", url: "https://www.elboletin.com/los-programas-electorales-del-29n-enfrentan-las-propuestas-de-los-partidos-sobre-vivienda-impuestos-y-salarios/" },
} as const;

export const PARTIDOS_PROGRAMA: { id: string; nombre: string; escanos: number; clave: string; slug?: string; nota?: string }[] = [
  { id: "PP", clave: "pp", nombre: "Partido Popular", escanos: 132, slug: "pp", nota: "Programa «La Reconstrucción Nacional», 249 medidas." },
  { id: "PSOE", clave: "psoe", nombre: "PSOE", escanos: 117, slug: "psoe", nota: "Programa «La fuerza de seguir avanzando», 500 compromisos." },
  { id: "Vox", clave: "vox", nombre: "Vox", escanos: 52, slug: "vox", nota: "Programa «Es sentido común», 115 medidas." },
  { id: "ERC", clave: "erc", nombre: "Esquerra Republicana", escanos: 11, slug: "erc" },
  { id: "Frente Amplio", clave: "frente-amplio", nombre: "Frente Amplio", escanos: 10, nota: "Programa de 18 capítulos." },
  { id: "EH Bildu", clave: "bildu", nombre: "EH Bildu", escanos: 7 },
  { id: "Junts", clave: "junts", nombre: "Junts per Catalunya", escanos: 5, slug: "junts" },
  { id: "Compromís", clave: "compromis", nombre: "Compromís", escanos: 3 },
  { id: "PNV", clave: "pnv", nombre: "PNV", escanos: 3, slug: "pnv" },
  { id: "BNG", clave: "bng", nombre: "BNG", escanos: 2 },
  { id: "CC", clave: "cc", nombre: "Coalición Canaria", escanos: 2, slug: "cc" },
  { id: "UPN", clave: "upn", nombre: "UPN", escanos: 2, slug: "upn", nota: "Se presentó en coalición con el PP y no publicó propuestas propias sobre empleo." },
  { id: "Adelante Andalucía", clave: "adelante", nombre: "Adelante Andalucía", escanos: 4 },
];

export const MEDIDAS: Medida[] = [
  // ---------- PP ----------
  { partido: "PP", tema: "Vivienda", texto: "Derogar la Ley de Vivienda: se acaban las zonas tensionadas y los índices que limitan el precio del alquiler.", efectos: { inquilino: "quita", casero: "da" }, fuente: "progPP", ref: "medida 145, p. 53" },
  { partido: "PP", tema: "Vivienda", texto: "Bajar el IVA de la compra de la primera vivienda del 10 % al 4 % para menores de 40 años, y ampliar el aval público hasta el 20 %.", efectos: { comprar: "da", joven: "da" }, fuente: "progPP", ref: "medidas 153 y 154, pp. 54-55", ue: UE.ivaVivienda },
  { partido: "PP", tema: "Vivienda", texto: "Construir un millón de viviendas con una nueva Ley del Suelo.", efectos: { comprar: "da" }, fuente: "progPP", ref: "p. 53" },
  { partido: "PP", tema: "Vivienda", texto: "Ventajas fiscales al propietario que renueve el alquiler tres años con subidas por debajo del IPC.", efectos: { casero: "da" }, fuente: "progPP", ref: "medida 156, p. 55" },
  { partido: "PP", tema: "Vivienda", texto: "Una ley para recuperar en 48 horas la vivienda okupada.", efectos: { casero: "da" }, fuente: "progPP", ref: "medida 157, p. 55" },
  { partido: "PP", tema: "Impuestos", texto: "Quien cobre el salario mínimo no pagará IRPF; subir los mínimos personales y familiares y bajar el IRPF a rentas medias y bajas.", efectos: { asalariado: "da", "rentas-bajas": "da", familia: "da" }, fuente: "progPP", ref: "medida 177, p. 60" },
  { partido: "PP", tema: "Impuestos", texto: "Jóvenes de 18 a 35 años: rebaja del IRPF del 100 %, 75 %, 50 % y 25 % en sus cuatro primeros años de declaración.", efectos: { joven: "da" }, fuente: "progPP", ref: "medida 179, p. 60" },
  { partido: "PP", tema: "Impuestos", texto: "IVA del 0 % en los alimentos básicos.", efectos: { familia: "da", "rentas-bajas": "da", pensionista: "da" }, fuente: "progPP", ref: "medida 180, p. 61", ue: UE.ivaAlimentos },
  { partido: "PP", tema: "Autónomos", texto: "Nuevos autónomos sin cuota el primer año, y también el segundo si ganan menos del salario mínimo.", efectos: { autonomo: "da" }, fuente: "progPP", ref: "medida 170, p. 59" },
  { partido: "PP", tema: "Autónomos", texto: "Que los autónomos que facturen menos de 85.000 € no cobren ni declaren IVA.", efectos: { autonomo: "da" }, fuente: "progPP", ref: "medida 171, p. 59", ue: UE.ivaPymes },
  { partido: "PP", tema: "Autónomos", texto: "La empresa no paga cotización por su primer contratado durante un año (el 50 % el segundo).", efectos: { autonomo: "da" }, fuente: "progPP", ref: "medida 171, p. 59" },
  { partido: "PP", tema: "Trabajo", texto: "No reduce la jornada legal: propone bancos de horas y teletrabajo.", efectos: {}, fuente: "progPP", ref: "medida 162, p. 57" },
  { partido: "PP", tema: "Pensiones", texto: "Subir las pensiones cada año con el IPC y deducciones en el IRPF para quien siga trabajando jubilado.", efectos: { pensionista: "da" }, fuente: "progPP", ref: "medida 108, p. 43" },
  { partido: "PP", tema: "Familia", texto: "Juntar las deducciones familiares en una sola ayuda mensual que se cobra aunque no se pague IRPF; escuela de 0 a 3 años gratis; declaración conjunta para parejas de hecho.", efectos: { familia: "da" }, fuente: "progPP", ref: "medidas 158 y 163, pp. 56-57" },
  { partido: "PP", tema: "Familia", texto: "Deducción del 40 % de lo que se pague por cuidar a un familiar dependiente.", efectos: { familia: "da", pensionista: "da" }, fuente: "progPP", ref: "medida 114, p. 44" },
  { partido: "PP", tema: "Familia", texto: "Prohibir las redes sociales a menores de 14 años y pedir permiso de los padres hasta los 16.", efectos: {}, fuente: "progPP", ref: "medida 168, p. 58" },
  { partido: "PP", tema: "Educación", texto: "Sustituir la ley educativa actual (LOMLOE) y garantizar el castellano como lengua de enseñanza.", efectos: {}, fuente: "progPP", ref: "medidas 96 y 209, pp. 39 y 67" },
  { partido: "PP", tema: "Inmigración", texto: "Prohibir las regularizaciones masivas, cuotas anuales de inmigración y prohibir el burka y el niqab en la calle.", efectos: { extranjero: "quita" }, fuente: "progPP", ref: "medidas 41 a 43, pp. 22-23" },
  { partido: "PP", tema: "Energía", texto: "Anular el calendario de cierre de las nucleares y quitar el impuesto del 7 % a la producción eléctrica.", efectos: {}, fuente: "progPP", ref: "medidas 228 y 229, p. 71" },

  // ---------- PSOE ----------
  { partido: "PSOE", tema: "Vivienda", texto: "Mantener la Ley de Vivienda y congelar temporalmente los alquileres por encima del índice en zonas tensionadas.", efectos: { inquilino: "da", casero: "quita" }, fuente: "progPSOE", ref: "compromiso 62, p. 31" },
  { partido: "PSOE", tema: "Vivienda", texto: "Parque público estatal de 100.000 viviendas (CASA 47) y dedicar el 1 % del PIB al año a vivienda.", efectos: { inquilino: "da", joven: "da" }, fuente: "progPSOE", ref: "compromisos 38 y 42, pp. 28-29", ue: UE.reglasFiscales },
  { partido: "PSOE", tema: "Vivienda", texto: "Impuesto progresivo a grandes propietarios y fondos que no alquilen a precio asequible.", efectos: { casero: "quita" }, fuente: "progPSOE", ref: "compromisos 70 y 72, pp. 32-33" },
  { partido: "PSOE", tema: "Vivienda", texto: "Préstamos sin intereses de hasta 50.000 € para la entrada de la primera vivienda.", efectos: { comprar: "da", joven: "da" }, fuente: "progPSOE", ref: "compromiso 67, p. 32" },
  { partido: "PSOE", tema: "Trabajo", texto: "Salario mínimo fijado por ley por encima del 60 % del salario medio, sin que se lo coman los pluses.", efectos: { "rentas-bajas": "da", asalariado: "da" }, fuente: "progPSOE", ref: "compromiso 87, p. 38", ue: UE.smi },
  { partido: "PSOE", tema: "Trabajo", texto: "Completar la jornada de 37,5 horas sin bajar el sueldo e incentivar las 35 horas por convenio.", efectos: { asalariado: "da" }, fuente: "progPSOE", ref: "compromiso 108, p. 42" },
  { partido: "PSOE", tema: "Impuestos", texto: "Deducción en el IRPF que se activa cuando suben los precios, para rentas medias y bajas; las subidas del salario mínimo no supondrán más impuestos.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "progPSOE", ref: "compromiso 88, p. 38" },
  { partido: "PSOE", tema: "Impuestos", texto: "Subir el impuesto a las rentas del ahorro de más de 300.000 € hasta el 35 %.", efectos: { "rentas-altas": "quita" }, fuente: "progPSOE", ref: "compromiso 130, p. 49" },
  { partido: "PSOE", tema: "Pensiones", texto: "Blindar en la Constitución que las pensiones suban con el IPC; un año más de cotización por cada hijo; pensión de orfandad del 20 % al 30 %.", efectos: { pensionista: "da", familia: "da" }, fuente: "progPSOE", ref: "compromisos 100, 101 y 106, pp. 41-42" },
  { partido: "PSOE", tema: "Familia", texto: "Ayuda por crianza para hogares con menores (sin importe fijado) y una «Cuenta de Futuro» de 1.000 € al nacer.", efectos: { familia: "da" }, fuente: "progPSOE", ref: "compromisos 192 y 193, pp. 57-58" },
  { partido: "PSOE", tema: "Educación", texto: "Escuela de 0 a 3 años universal, comedor gratis para alumnos en situación de pobreza y avanzar hacia un primer año de universidad pública gratis.", efectos: { familia: "da", joven: "da", "rentas-bajas": "da" }, fuente: "progPSOE", ref: "compromisos 157, 168 y 179, pp. 52-55" },
  { partido: "PSOE", tema: "Sanidad", texto: "Primera consulta de psicología gratis en menos de 30 días y ayuda dental de hasta 200 € al año.", efectos: { "rentas-bajas": "da" }, fuente: "progPSOE", ref: "compromisos 137 y 143, pp. 50-51" },
  { partido: "PSOE", tema: "Autónomos", texto: "Seguir con la cotización según ingresos reales, sin fijar cuantías.", efectos: {}, fuente: "progPSOE", ref: "compromiso 117, p. 43" },
  { partido: "PSOE", tema: "Inmigración", texto: "Plan de Integración de 500 millones y más vías legales para llegar.", efectos: { extranjero: "da" }, fuente: "progPSOE", ref: "compromisos 388 y 389, p. 93" },

  // ---------- Vox ----------
  { partido: "Vox", tema: "Vivienda", texto: "Derogar la Ley de Vivienda.", efectos: { inquilino: "quita", casero: "da" }, fuente: "progVox", ref: "medida 30, p. 19" },
  { partido: "Vox", tema: "Vivienda", texto: "IVA del 0 % en la primera vivienda nueva y sin impuesto de transmisiones (ITP) en la de segunda mano para familias españolas.", efectos: { comprar: "da", joven: "da" }, fuente: "progVox", ref: "medida 34, p. 20", ue: UE.ivaVivienda },
  { partido: "Vox", tema: "Vivienda", texto: "«Prioridad nacional» en vivienda protegida y ayudas al alquiler, y prohibir alquilar a inmigrantes en situación irregular.", efectos: { extranjero: "quita" }, fuente: "progVox", ref: "medidas 27 y 32, pp. 19-21", ue: UE.prioridad },
  { partido: "Vox", tema: "Vivienda", texto: "Desalojo de okupas en 24 horas.", efectos: { casero: "da" }, fuente: "progVox", ref: "medida 31, p. 20" },
  { partido: "Vox", tema: "Impuestos", texto: "Simplificar y bajar el IRPF, con más rebaja cuantos más hijos, y bajar el impuesto de sociedades. El programa no da cifras.", efectos: { asalariado: "da", familia: "da", "rentas-altas": "da", "rentas-bajas": "da" }, fuente: "progVox", ref: "medida 2, p. 7", ue: UE.reglasFiscales },
  { partido: "Vox", tema: "Autónomos", texto: "Cuota de cero euros para los autónomos que ganen menos del salario mínimo; progresiva a partir de ahí.", efectos: { autonomo: "da" }, fuente: "progVox", ref: "medida 2, p. 7" },
  { partido: "Vox", tema: "Trabajo", texto: "Derogar la legislación laboral del Gobierno de Sánchez. No trata la jornada ni el salario mínimo.", efectos: { asalariado: "quita" }, fuente: "progVox", ref: "medida 8, p. 11" },
  { partido: "Vox", tema: "Pensiones", texto: "«Garantizar la sostenibilidad» de las pensiones, sin cifras ni medidas concretas.", efectos: {}, fuente: "progVox", ref: "medida 7, p. 8" },
  { partido: "Vox", tema: "Familia", texto: "Ventajas de familia numerosa desde el primer hijo; el Estado paga la cotización de quien deje de trabajar para cuidar a sus hijos; escuela 0-3 gratis y deducciones por material escolar.", efectos: { familia: "da" }, fuente: "progVox", ref: "medida 94, p. 44" },
  { partido: "Vox", tema: "Familia", texto: "Derogar las leyes de género actuales.", efectos: {}, fuente: "progVox", ref: "medida 47, p. 26" },
  { partido: "Vox", tema: "Sanidad", texto: "Excluir de la sanidad pública a los inmigrantes en situación irregular, salvo urgencias.", efectos: { extranjero: "quita" }, fuente: "progVox", ref: "medida 20, p. 16" },
  { partido: "Vox", tema: "Inmigración", texto: "Suprimir el arraigo, prohibir las regularizaciones masivas y un plan de «remigración».", efectos: { extranjero: "quita" }, fuente: "progVox", ref: "medidas 9, 11 y 13, p. 13", ue: UE.migracion },
  { partido: "Vox", tema: "Energía", texto: "Bajar mucho los impuestos de la luz, derogar el calendario de cierre de las nucleares y revertir las normas del Pacto Verde Europeo y la Agenda 2030.", efectos: {}, fuente: "progVox", ref: "medidas 8 y 44, pp. 9-10 y 25", ue: UE.pactoVerde },
  { partido: "Vox", tema: "Educación", texto: "Derogar la LOMLOE, enseñanza en español en toda España y prohibir el móvil en clase.", efectos: {}, fuente: "progVox", ref: "medidas 66 y 69, p. 35" },

  // ---------- Frente Amplio ----------
  { partido: "Frente Amplio", tema: "Vivienda", texto: "Topar el alquiler al 25 % de la renta mediana local, con un máximo de 600 € al mes por 80 m².", efectos: { inquilino: "da", casero: "quita" }, fuente: "progFA", ref: "pp. 13 y 16" },
  { partido: "Frente Amplio", tema: "Vivienda", texto: "1,5 millones de viviendas públicas en 12 años, con el 1 % del PIB al año.", efectos: { inquilino: "da", joven: "da" }, fuente: "progFA", ref: "p. 13", ue: UE.reglasFiscales },
  { partido: "Frente Amplio", tema: "Vivienda", texto: "Acabar con las licencias de pisos turísticos en tres años y subirles el IVA al 21 %; impuesto del 10 % del valor de los pisos a empresas y a particulares con cuatro o más, si pasan de 800.000 €.", efectos: { casero: "quita" }, fuente: "progFA", ref: "pp. 15 y 21" },
  { partido: "Frente Amplio", tema: "Trabajo", texto: "Jornada de 37,5 horas y avance hasta 32 horas sin bajar el sueldo. Salario mínimo del 60 % del salario medio neto.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "progFA", ref: "pp. 57 y 61", ue: UE.smi },
  { partido: "Frente Amplio", tema: "Trabajo", texto: "Paro del 80 % de la base los seis primeros meses (hoy es el 70 %).", efectos: { "rentas-bajas": "da", asalariado: "da" }, fuente: "progFA", ref: "p. 59" },
  { partido: "Frente Amplio", tema: "Impuestos", texto: "Bajar el IRPF a sueldos de hasta 27.000 €; tipo del 52 % desde 300.000 €; impuesto anual del 3 % a patrimonios de más de 50 millones.", efectos: { asalariado: "da", "rentas-bajas": "da", "rentas-altas": "quita" }, fuente: "progFA", ref: "pp. 50-51" },
  { partido: "Frente Amplio", tema: "Impuestos", texto: "Eliminar la deducción en el IRPF por aportar a planes de pensiones individuales.", efectos: { asalariado: "quita", autonomo: "quita" }, fuente: "progFA", ref: "p. 51" },
  { partido: "Frente Amplio", tema: "Autónomos", texto: "Cuota fija de 88 € para los autónomos que ganen menos del salario mínimo al año.", efectos: { autonomo: "da" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Pensiones", texto: "Ninguna pensión por debajo del salario mínimo; jubilación a los 65 (a los 60 en trabajos penosos); quitar los recortes a quien se jubila antes con más de 40 años cotizados.", efectos: { pensionista: "da" }, fuente: "progFA", ref: "pp. 63-64" },
  { partido: "Frente Amplio", tema: "Familia", texto: "200 € al mes por cada hijo menor de 18 años, aunque no se pague IRPF; permiso por nacimiento de hasta 20 semanas.", efectos: { familia: "da" }, fuente: "progFA", ref: "pp. 25 y 28" },
  { partido: "Frente Amplio", tema: "Sanidad", texto: "Integrar MUFACE, MUGEJU e ISFAS en la sanidad pública.", efectos: {}, fuente: "progFA", ref: "p. 31" },
  { partido: "Frente Amplio", tema: "Inmigración", texto: "Regularización por un procedimiento permanente, cerrar los CIE y voto en municipales para los inmigrantes.", efectos: { extranjero: "da" }, fuente: "progFA", ref: "pp. 149-151", ue: UE.migracion },

  // ---------- ERC ----------
  { partido: "ERC", tema: "Impuestos", texto: "Bajar el IRPF de las rentas del trabajo de menos de 35.000 € y subir del 30 % al 35 % el tipo máximo de las ganancias de capital.", efectos: { asalariado: "da", "rentas-altas": "quita" }, fuente: "tupapeleta" },
  { partido: "ERC", tema: "Impuestos", texto: "Hacer permanente el impuesto a las grandes fortunas y subirlo por encima de 10 millones.", efectos: { "rentas-altas": "quita" }, fuente: "tupapeleta" },
  { partido: "ERC", tema: "Trabajo", texto: "Jornada de 37,5 horas por ley sin bajar el sueldo y un salario mínimo catalán de 1.460 €.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "tupapeleta" },
  { partido: "ERC", tema: "Autónomos", texto: "Cuota reducida para quien gane menos del salario mínimo, cuota cero por enfermedad grave y subsidio para autónomos de más de 52 años tras cerrar.", efectos: { autonomo: "da" }, fuente: "gestiones" },
  { partido: "ERC", tema: "Pensiones", texto: "Subir las pensiones con el IPC de cada territorio.", efectos: { pensionista: "da" }, fuente: "guia" },

  // ---------- EH Bildu ----------
  { partido: "EH Bildu", tema: "Vivienda", texto: "Tope del 2 % a la subida anual del alquiler, contratos con prórroga automática y prohibir los desahucios de familias vulnerables sin alternativa.", efectos: { inquilino: "da", casero: "quita" }, fuente: "politicheck" },
  { partido: "EH Bildu", tema: "Vivienda", texto: "Prohibir la compra especulativa por fondos y grandes tenedores, IVA del 21 % a los pisos turísticos y suprimir las SOCIMI.", efectos: { casero: "quita" }, fuente: "politicheck" },
  { partido: "EH Bildu", tema: "Trabajo", texto: "Semana de 32 horas o cuatro días sin bajar el sueldo; primero 35 horas en las pymes en tres años.", efectos: { asalariado: "da" }, fuente: "tupapeleta" },
  { partido: "EH Bildu", tema: "Pensiones", texto: "Pensiones mínimas de al menos 1.220 € ligadas al salario mínimo; rechazo a subir la edad de jubilación.", efectos: { pensionista: "da", "rentas-bajas": "da" }, fuente: "guia" },
  { partido: "EH Bildu", tema: "Impuestos", texto: "Más impuestos a la banca y a las grandes fortunas.", efectos: { "rentas-altas": "quita" }, fuente: "tupapeleta" },

  // ---------- Junts ----------
  { partido: "Junts", tema: "Impuestos", texto: "Ajustar el IRPF a la inflación, bajar los primeros tramos, subir los mínimos personales y familiares y eliminar el impuesto de sucesiones.", efectos: { asalariado: "da", familia: "da", "rentas-altas": "da" }, fuente: "tupapeleta" },
  { partido: "Junts", tema: "Vivienda", texto: "Deducción en el IRPF del 15 % del alquiler o la hipoteca, hasta 11.630 € al año.", efectos: { inquilino: "da", comprar: "da" }, fuente: "datosclaros" },
  { partido: "Junts", tema: "Vivienda", texto: "Rechaza topar los alquileres, pero propone prohibir hasta 2028 que fondos y bancos compren viviendas.", efectos: {}, fuente: "electomania" },
  { partido: "Junts", tema: "Pensiones", texto: "Subir las pensiones cada año con el IPC catalán.", efectos: { pensionista: "da" }, fuente: "guia" },

  // ---------- Compromís ----------
  { partido: "Compromís", tema: "Familia", texto: "Prestación universal de 200 € al mes por hijo.", efectos: { familia: "da" }, fuente: "electomania" },
  { partido: "Compromís", tema: "Vivienda", texto: "Alquiler indefinido como norma, con derecho del propietario a recuperar la vivienda para él o su familia.", efectos: { inquilino: "da", casero: "quita" }, fuente: "wolorent" },
  { partido: "Compromís", tema: "Trabajo", texto: "Semana laboral de 32 horas.", efectos: { asalariado: "da" }, fuente: "elboletin" },

  // ---------- PNV ----------
  { partido: "PNV", tema: "Vivienda", texto: "Agilizar los trámites urbanísticos, movilizar vivienda vacía y evitar el uso fraudulento de los contratos de temporada.", efectos: { inquilino: "da" }, fuente: "politicheck" },
  { partido: "PNV", tema: "Pensiones", texto: "Subir las pensiones cada año con el IPC.", efectos: { pensionista: "da" }, fuente: "guia" },
  { partido: "PNV", tema: "Trabajo", texto: "Que Euskadi pueda fijar su propio salario mínimo.", efectos: {}, fuente: "elboletin" },

  // ---------- BNG ----------
  { partido: "BNG", tema: "Vivienda", texto: "Topes al alquiler por ley, quitar las deducciones del IRPF a quien alquile por encima del índice e impuesto a la vivienda vacía desde 10 €/m².", efectos: { inquilino: "da", casero: "quita" }, fuente: "atlantico" },
  { partido: "BNG", tema: "Pensiones", texto: "Pensiones mínimas iguales al salario mínimo, jubilación a los 65, derogar las reformas de 2011, 2013, 2021 y 2023 y eliminar el MEI.", efectos: { pensionista: "da", asalariado: "da" }, fuente: "atlantico" },
  { partido: "BNG", tema: "Trabajo", texto: "Jornada de 35 horas y después 32 en cuatro días; salario mínimo del 60 % del salario medio.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "atlantico", ue: UE.smi },
  { partido: "BNG", tema: "Sanidad", texto: "Quitar el copago farmacéutico y añadir dentista, óptica y podología a la sanidad pública.", efectos: { pensionista: "da", "rentas-bajas": "da" }, fuente: "atlantico" },
  { partido: "BNG", tema: "Educación", texto: "Retirar poco a poco los conciertos educativos y sacar la religión del currículo.", efectos: { familia: "quita" }, fuente: "atlantico" },

  // ---------- Coalición Canaria ----------
  { partido: "CC", tema: "Impuestos", texto: "Ajustar el IRPF a la inflación y mejorar las deducciones familiares.", efectos: { asalariado: "da", familia: "da" }, fuente: "tupapeleta" },
  { partido: "CC", tema: "Pensiones", texto: "Pensiones actualizadas al coste de la vida.", efectos: { pensionista: "da" }, fuente: "tupapeleta" },

  // ---------- Adelante Andalucía ----------
  { partido: "Adelante Andalucía", tema: "Autónomos", texto: "Cuota según lo que se gane y cero si no hay beneficio, con regularización después.", efectos: { autonomo: "da" }, fuente: "gestiones" },
  { partido: "Adelante Andalucía", tema: "Vivienda", texto: "Topes al alquiler, contratos más largos e impuestos a quien acumule viviendas.", efectos: { inquilino: "da", casero: "quita" }, fuente: "wolorent" },
];
