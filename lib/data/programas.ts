// Programas electorales del 29-N (2026): las medidas que afectan directamente a cada tipo de persona.
// Fuente: resúmenes de los programas publicados por medios y comparadores (se cita uno en cada medida).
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
export interface Medida {
  partido: string;
  tema: "Vivienda" | "Impuestos" | "Trabajo" | "Autónomos" | "Pensiones" | "Familia" | "Sanidad" | "Educación" | "Inmigración" | "Energía";
  texto: string;
  efectos: Partial<Record<Perfil, Efecto>>;
  fuente: keyof typeof FUENTES;
}

export const FUENTES = {
  atlantico: { titulo: "Comparador de los programas electorales del 29-N (Atlántico)", url: "https://www.atlantico.net/espana/comparador-programas-electorales-generales-pp-psoe-vox-frente-amplio-bng_1_20261128-4511845.html" },
  utrece: { titulo: "Qué proponen los partidos si eres trabajador (Utrece)", url: "https://utrece.com/articulo-29n-programas-trabajadores" },
  tupapeleta: { titulo: "Impuestos, salarios y pensiones: qué propone cada partido (TuPapeleta)", url: "https://tupapeleta.es/propuestas/impuestos-salarios-pensiones/" },
  doblelectura: { titulo: "Qué propone cada partido sobre empleo y salarios (Doble Lectura)", url: "https://doblelectura.es/guia/propuestas-empleo-salarios-elecciones-generales-2026" },
  gestiones: { titulo: "Propuestas laborales 29N (Gestiones Laborales)", url: "https://gestioneslaborales.es/propuestas-laborales-elecciones-generales-2026/" },
  politicheck: { titulo: "Comparador de programas del 29N (Politicheck)", url: "https://politicheck.es/29n-programas" },
  wolorent: { titulo: "Qué proponen los partidos en vivienda (Wolorent)", url: "https://www.wolorent.com/blog/que-proponen-partidos-politicos-vivienda-elecciones-29-noviembre" },
  electomania: { titulo: "Programas electorales 29N: qué propone cada partido (Electomanía)", url: "https://electomania.es/programas-electorales-29n-comparativa/" },
  guia: { titulo: "Qué propone cada partido sobre pensiones (Guía Electoral)", url: "https://guiaelectoral.es/temas/pensiones" },
  infobae: { titulo: "Las propuestas económicas de cada partido para el 29-N (Infobae)", url: "https://www.infobae.com/espana/2026/11/28/vivienda-pensiones-e-impuestos-las-propuestas-economicas-de-cada-partido-para-el-29-n/" },
  datosclaros: { titulo: "Comparador de programas electorales 29N (DatosClaros)", url: "https://www.datosclaros.es/comparador-de-programas-29n/" },
  rankia: { titulo: "Programas electorales del 29-N: qué propone cada partido en economía (Rankia)", url: "https://www.rankia.com/blog/opiniones/7550647-programas-electorales-29-n-que-propone-cada-partido-economia" },
  elboletin: { titulo: "Los programas del 29N enfrentan las propuestas sobre vivienda, impuestos y salarios (El Boletín)", url: "https://www.elboletin.com/los-programas-electorales-del-29n-enfrentan-las-propuestas-de-los-partidos-sobre-vivienda-impuestos-y-salarios/" },
} as const;

export const PARTIDOS_PROGRAMA: { id: string; nombre: string; escanos: number; slug?: string; nota?: string }[] = [
  { id: "PP", nombre: "Partido Popular", escanos: 132, slug: "pp", nota: "Programa «La Reconstrucción Nacional», 249 medidas." },
  { id: "PSOE", nombre: "PSOE", escanos: 117, slug: "psoe", nota: "Programa «La fuerza de seguir avanzando», más de 370 compromisos." },
  { id: "Vox", nombre: "Vox", escanos: 52, slug: "vox", nota: "Programa «Es sentido común», 115 medidas." },
  { id: "ERC", nombre: "Esquerra Republicana", escanos: 11, slug: "erc" },
  { id: "Frente Amplio", nombre: "Frente Amplio", escanos: 10, nota: "Programa de 18 capítulos." },
  { id: "EH Bildu", nombre: "EH Bildu", escanos: 7 },
  { id: "Junts", nombre: "Junts per Catalunya", escanos: 5, slug: "junts" },
  { id: "Compromís", nombre: "Compromís", escanos: 3 },
  { id: "PNV", nombre: "PNV", escanos: 3, slug: "pnv" },
  { id: "BNG", nombre: "BNG", escanos: 2 },
  { id: "CC", nombre: "Coalición Canaria", escanos: 2, slug: "cc" },
  { id: "UPN", nombre: "UPN", escanos: 2, slug: "upn", nota: "Se presentó en coalición con el PP y no publicó propuestas propias sobre empleo." },
  { id: "Adelante Andalucía", nombre: "Adelante Andalucía", escanos: 4 },
];

export const MEDIDAS: Medida[] = [
  // ---------- PP ----------
  { partido: "PP", tema: "Vivienda", texto: "Derogar la Ley de Vivienda: se acaban las zonas tensionadas y los índices que limitan el precio del alquiler.", efectos: { inquilino: "quita", casero: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Vivienda", texto: "Bajar el IVA de la compra de la primera vivienda del 10 % al 4 % para menores de 40 años, y ampliar el aval público hasta el 20 %.", efectos: { comprar: "da", joven: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Vivienda", texto: "Construir un millón de viviendas con una nueva Ley del Suelo.", efectos: { comprar: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Vivienda", texto: "Ventajas fiscales al propietario que renueve el alquiler tres años con subidas por debajo del IPC.", efectos: { casero: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Vivienda", texto: "Desalojo de okupas en 48 horas por orden judicial.", efectos: { casero: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Impuestos", texto: "Quien cobre el salario mínimo no pagará IRPF; subir los mínimos personales y familiares y bajar el IRPF a rentas medias y bajas.", efectos: { asalariado: "da", "rentas-bajas": "da", familia: "da" }, fuente: "utrece" },
  { partido: "PP", tema: "Impuestos", texto: "Jóvenes de 18 a 35 años: rebaja del IRPF del 100 %, 75 %, 50 % y 25 % en sus cuatro primeros años de declaración.", efectos: { joven: "da" }, fuente: "utrece" },
  { partido: "PP", tema: "Impuestos", texto: "IVA del 0 % en los alimentos básicos.", efectos: { familia: "da", "rentas-bajas": "da", pensionista: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Autónomos", texto: "Nuevos autónomos sin cuota el primer año, y el segundo si ganan menos del salario mínimo. Sin IVA para quien facture menos de 85.000 €.", efectos: { autonomo: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Autónomos", texto: "La empresa no paga cotización por su primer contratado durante un año (el 50 % el segundo).", efectos: { autonomo: "da" }, fuente: "atlantico" },
  { partido: "PP", tema: "Trabajo", texto: "No reduce la jornada legal: propone bancos de horas y teletrabajo.", efectos: {}, fuente: "utrece" },
  { partido: "PP", tema: "Pensiones", texto: "Subir las pensiones cada año con el IPC y deducciones en el IRPF para quien siga trabajando jubilado.", efectos: { pensionista: "da" }, fuente: "utrece" },
  { partido: "PP", tema: "Familia", texto: "Juntar las deducciones familiares en una sola ayuda mensual que se cobra aunque no se pague IRPF; escuela de 0 a 3 años gratis; declaración conjunta para parejas de hecho.", efectos: { familia: "da" }, fuente: "utrece" },
  { partido: "PP", tema: "Familia", texto: "Deducción del 40 % de lo que se pague por cuidar a un familiar dependiente.", efectos: { familia: "da", pensionista: "da" }, fuente: "utrece" },
  { partido: "PP", tema: "Familia", texto: "Prohibir las redes sociales a menores de 14 años.", efectos: {}, fuente: "atlantico" },
  { partido: "PP", tema: "Educación", texto: "Sustituir la ley educativa actual (LOMLOE) y garantizar el castellano como lengua de enseñanza.", efectos: {}, fuente: "atlantico" },
  { partido: "PP", tema: "Inmigración", texto: "Prohibir las regularizaciones masivas, cuotas anuales de inmigración y prohibir el burka y el niqab en la calle.", efectos: { extranjero: "quita" }, fuente: "atlantico" },
  { partido: "PP", tema: "Energía", texto: "Anular el calendario de cierre de las nucleares y quitar el impuesto del 7 % a la producción eléctrica.", efectos: {}, fuente: "atlantico" },

  // ---------- PSOE ----------
  { partido: "PSOE", tema: "Vivienda", texto: "Mantener la Ley de Vivienda y congelar temporalmente los alquileres por encima del índice en zonas tensionadas.", efectos: { inquilino: "da", casero: "quita" }, fuente: "atlantico" },
  { partido: "PSOE", tema: "Vivienda", texto: "Parque público estatal de 100.000 viviendas (CASA 47) y dedicar el 1 % del PIB al año a vivienda.", efectos: { inquilino: "da", joven: "da" }, fuente: "atlantico" },
  { partido: "PSOE", tema: "Vivienda", texto: "Impuesto progresivo a grandes propietarios y fondos que no alquilen a precio asequible.", efectos: { casero: "quita" }, fuente: "atlantico" },
  { partido: "PSOE", tema: "Vivienda", texto: "Préstamos ICO sin intereses de hasta 50.000 € para la entrada de la primera vivienda.", efectos: { comprar: "da", joven: "da" }, fuente: "datosclaros" },
  { partido: "PSOE", tema: "Trabajo", texto: "Salario mínimo fijado por ley por encima del 60 % del salario medio, sin que se lo coman los pluses.", efectos: { "rentas-bajas": "da", asalariado: "da" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Trabajo", texto: "Completar la jornada de 37,5 horas sin bajar el sueldo e incentivar las 35 horas por convenio.", efectos: { asalariado: "da" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Impuestos", texto: "Deducción en el IRPF que se activa cuando suben los precios, para rentas medias y bajas; las subidas del salario mínimo no supondrán más impuestos.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Impuestos", texto: "Subir el impuesto a las rentas del ahorro de más de 300.000 € hasta el 35 %.", efectos: { "rentas-altas": "quita" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Pensiones", texto: "Blindar en la Constitución que las pensiones suban con el IPC; un año más de cotización por cada hijo; pensión de orfandad del 20 % al 30 %.", efectos: { pensionista: "da", familia: "da" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Familia", texto: "Ayuda por crianza para hogares con menores (sin importe fijado) y una «Cuenta de Futuro» de 1.000 € al nacer.", efectos: { familia: "da" }, fuente: "utrece" },
  { partido: "PSOE", tema: "Educación", texto: "Escuela de 0 a 3 años universal, comedor gratis para alumnos pobres y primer año de universidad pública gratis.", efectos: { familia: "da", joven: "da", "rentas-bajas": "da" }, fuente: "atlantico" },
  { partido: "PSOE", tema: "Sanidad", texto: "Primera consulta de psicología gratis en menos de 30 días y ayuda dental de hasta 200 € al año.", efectos: { "rentas-bajas": "da" }, fuente: "atlantico" },
  { partido: "PSOE", tema: "Autónomos", texto: "Seguir con la cotización según ingresos reales, sin fijar cuantías.", efectos: {}, fuente: "doblelectura" },
  { partido: "PSOE", tema: "Inmigración", texto: "Plan de Integración de 500 millones y más vías legales para llegar.", efectos: { extranjero: "da" }, fuente: "atlantico" },

  // ---------- Vox ----------
  { partido: "Vox", tema: "Vivienda", texto: "Derogar la Ley de Vivienda.", efectos: { inquilino: "quita", casero: "da" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Vivienda", texto: "IVA del 0 % y sin impuesto de transmisiones (ITP) en la primera vivienda para familias españolas.", efectos: { comprar: "da", joven: "da" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Vivienda", texto: "«Prioridad nacional» en vivienda protegida y ayudas al alquiler, y prohibir alquilar a inmigrantes en situación irregular.", efectos: { extranjero: "quita" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Vivienda", texto: "Desalojo de okupas en 24 horas.", efectos: { casero: "da" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Impuestos", texto: "IRPF con solo dos tipos, 15 % y 25 % a partir de 70.000 €, con 22.000 € exentos y 4 puntos menos por cada hijo. Bajar el IVA y el impuesto de sociedades al 15 %.", efectos: { asalariado: "da", familia: "da", "rentas-altas": "da", "rentas-bajas": "da" }, fuente: "datosclaros" },
  { partido: "Vox", tema: "Autónomos", texto: "Cuota de cero euros para los autónomos que ganen menos del salario mínimo; progresiva a partir de ahí.", efectos: { autonomo: "da" }, fuente: "doblelectura" },
  { partido: "Vox", tema: "Trabajo", texto: "Derogar la legislación laboral del Gobierno de Sánchez. No trata la jornada ni el salario mínimo.", efectos: { asalariado: "quita" }, fuente: "utrece" },
  { partido: "Vox", tema: "Pensiones", texto: "«Garantizar la sostenibilidad» de las pensiones, sin cifras ni medidas concretas.", efectos: {}, fuente: "utrece" },
  { partido: "Vox", tema: "Familia", texto: "Ventajas de familia numerosa desde el primer hijo; el Estado paga la cotización de quien deje de trabajar para cuidar a sus hijos; escuela 0-3 gratis y deducciones por material escolar.", efectos: { familia: "da" }, fuente: "utrece" },
  { partido: "Vox", tema: "Familia", texto: "Derogar las leyes de género actuales.", efectos: {}, fuente: "atlantico" },
  { partido: "Vox", tema: "Sanidad", texto: "Excluir de la sanidad pública a los inmigrantes en situación irregular, salvo urgencias.", efectos: { extranjero: "quita" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Inmigración", texto: "Suprimir el arraigo, prohibir las regularizaciones masivas y un plan de «remigración».", efectos: { extranjero: "quita" }, fuente: "atlantico" },
  { partido: "Vox", tema: "Educación", texto: "Derogar la LOMLOE, enseñanza en español en toda España y prohibir el móvil en clase.", efectos: {}, fuente: "atlantico" },

  // ---------- Frente Amplio ----------
  { partido: "Frente Amplio", tema: "Vivienda", texto: "Topar el alquiler al 25 % de la renta mediana local, con un máximo de 600 € al mes por 80 m².", efectos: { inquilino: "da", casero: "quita" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Vivienda", texto: "1,5 millones de viviendas públicas en 12 años, con el 1 % del PIB al año.", efectos: { inquilino: "da", joven: "da" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Vivienda", texto: "Acabar con las licencias de pisos turísticos en tres años y subirles el IVA al 21 %; impuesto del 10 % a ciertos grandes tenedores.", efectos: { casero: "quita" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Trabajo", texto: "Jornada de 37,5 horas y avance hasta 32 horas sin bajar el sueldo. Salario mínimo del 60 % del salario medio neto.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "utrece" },
  { partido: "Frente Amplio", tema: "Trabajo", texto: "Paro del 80 % de la base los seis primeros meses (hoy es el 70 %).", efectos: { "rentas-bajas": "da", asalariado: "da" }, fuente: "utrece" },
  { partido: "Frente Amplio", tema: "Impuestos", texto: "Bajar el IRPF a sueldos de hasta 27.000 €; tipo del 52 % desde 300.000 €; impuesto anual del 3 % a patrimonios de más de 50 millones.", efectos: { asalariado: "da", "rentas-bajas": "da", "rentas-altas": "quita" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Impuestos", texto: "Eliminar la deducción en el IRPF por aportar a planes de pensiones individuales.", efectos: { asalariado: "quita", autonomo: "quita" }, fuente: "rankia" },
  { partido: "Frente Amplio", tema: "Autónomos", texto: "Cuota fija de 88 € para los autónomos que ganen menos del salario mínimo al año.", efectos: { autonomo: "da" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Pensiones", texto: "Ninguna pensión por debajo del salario mínimo; jubilación a los 65 (a los 60 en trabajos penosos); quitar los recortes a quien se jubila antes con más de 40 años cotizados.", efectos: { pensionista: "da" }, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Familia", texto: "200 € al mes por cada hijo menor de 18 años, aunque no se pague IRPF; permiso por nacimiento de hasta 20 semanas.", efectos: { familia: "da" }, fuente: "utrece" },
  { partido: "Frente Amplio", tema: "Sanidad", texto: "Integrar MUFACE, MUGEJU e ISFAS en la sanidad pública.", efectos: {}, fuente: "atlantico" },
  { partido: "Frente Amplio", tema: "Inmigración", texto: "Regularización por un procedimiento permanente, cerrar los CIE y voto en municipales para los inmigrantes.", efectos: { extranjero: "da" }, fuente: "atlantico" },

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
  { partido: "BNG", tema: "Trabajo", texto: "Jornada de 35 horas y después 32 en cuatro días; salario mínimo del 60 % del salario medio.", efectos: { asalariado: "da", "rentas-bajas": "da" }, fuente: "atlantico" },
  { partido: "BNG", tema: "Sanidad", texto: "Quitar el copago farmacéutico y añadir dentista, óptica y podología a la sanidad pública.", efectos: { pensionista: "da", "rentas-bajas": "da" }, fuente: "atlantico" },
  { partido: "BNG", tema: "Educación", texto: "Retirar poco a poco los conciertos educativos y sacar la religión del currículo.", efectos: { familia: "quita" }, fuente: "atlantico" },

  // ---------- Coalición Canaria ----------
  { partido: "CC", tema: "Impuestos", texto: "Ajustar el IRPF a la inflación y mejorar las deducciones familiares.", efectos: { asalariado: "da", familia: "da" }, fuente: "tupapeleta" },
  { partido: "CC", tema: "Pensiones", texto: "Pensiones actualizadas al coste de la vida.", efectos: { pensionista: "da" }, fuente: "tupapeleta" },

  // ---------- Adelante Andalucía ----------
  { partido: "Adelante Andalucía", tema: "Autónomos", texto: "Cuota según lo que se gane y cero si no hay beneficio, con regularización después.", efectos: { autonomo: "da" }, fuente: "gestiones" },
  { partido: "Adelante Andalucía", tema: "Vivienda", texto: "Topes al alquiler, contratos más largos e impuestos a quien acumule viviendas.", efectos: { inquilino: "da", casero: "quita" }, fuente: "wolorent" },
];
