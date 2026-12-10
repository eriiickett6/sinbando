// Distritos de las grandes ciudades. No son ayuntamientos: son divisiones del ayuntamiento
// con su propio consejo o junta, que aprueban cosas del barrio pero dependen del pleno de la ciudad.

export interface Acuerdo {
  texto: string;
  resultado: string;
}

export interface Distrito {
  slug: string;
  nombre: string;
  numero: number;
  web?: string;
  detalle?: {
    regidor: { nombre: string; partido: string; clave: string };
    presidencia: { nombre: string; partido: string; clave: string };
    grupos: string[];
    presupuesto: { anio: number; euros: number; fuente: string };
    pleno: { fecha: string; acuerdos: Acuerdo[]; fuente: string };
    fuentes: { titulo: string; url: string }[];
  };
}

export interface CiudadConDistritos {
  ine: string;
  ciudad: string;
  organo: string;
  explicacion: string;
  fuente: { titulo: string; url: string };
  distritos: Distrito[];
}

const BCN = "https://ajuntament.barcelona.cat";

export const CIUDADES_DISTRITOS: CiudadConDistritos[] = [
  {
    ine: "08019",
    ciudad: "Barcelona",
    organo: "Consell Municipal del Districte",
    explicacion:
      "Cada distrito tiene un regidor o regidora nombrado por la alcaldía, que lo gobierna, y un Consell Plenari con consejeros de todos los grupos del Ayuntamiento, presidido por alguien de un grupo. El Consell vota proposiciones y aprueba cosas del distrito (precios públicos, nombres de calles y equipamientos, reglamentos de participación), pero los presupuestos y las ordenanzas los aprueba el pleno de la ciudad.",
    fuente: { titulo: "Gaseta Municipal de Barcelona", url: "https://bcnroc.ajuntament.barcelona.cat" },
    distritos: [
      { slug: "ciutat-vella", nombre: "Ciutat Vella", numero: 1, web: `${BCN}/ciutatvella` },
      { slug: "eixample", nombre: "Eixample", numero: 2, web: `${BCN}/eixample` },
      { slug: "sants-montjuic", nombre: "Sants-Montjuïc", numero: 3, web: `${BCN}/sants-montjuic` },
      { slug: "les-corts", nombre: "Les Corts", numero: 4, web: `${BCN}/lescorts` },
      { slug: "sarria-sant-gervasi", nombre: "Sarrià-Sant Gervasi", numero: 5, web: `${BCN}/sarria-santgervasi` },
      { slug: "gracia", nombre: "Gràcia", numero: 6, web: `${BCN}/gracia` },
      { slug: "horta-guinardo", nombre: "Horta-Guinardó", numero: 7, web: `${BCN}/horta-guinardo` },
      {
        slug: "nou-barris",
        nombre: "Nou Barris",
        numero: 8,
        web: `${BCN}/noubarris`,
        detalle: {
          regidor: { nombre: "Xavier Marcé", partido: "PSC", clave: "psoe" },
          presidencia: { nombre: "Carolina Recio", partido: "BComú", clave: "sumar" },
          grupos: ["PSC", "BComú", "Junts", "ERC", "PP", "Vox"],
          presupuesto: {
            anio: 2026,
            euros: 35_628_162,
            fuente: `${BCN}/noubarris/sites/default/files/plenari/fitxers/Pressupostos_2026_NB.pdf`,
          },
          pleno: {
            fecha: "2025-12-16",
            acuerdos: [
              { texto: "Precios públicos del distrito para 2026.", resultado: "Informado al Consell" },
              { texto: "Medida de gobierno «Nou Barris, talento digital de Barcelona».", resultado: "Informada al Consell" },
              { texto: "Medida de gobierno de acción social en Nou Barris 2025-2027.", resultado: "Informada al Consell" },
              { texto: "Reglamento del Consell Sectorial d'Esports del distrito.", resultado: "En el orden del día como propuesta de acuerdo" },
            ],
            fuente:
              "https://bcnroc.ajuntament.barcelona.cat/jspui/bitstream/11703/144044/1/ACORDSConsellMunicipaldelDistrictedeNouBarrissessiode16dedesembrede2025..pdf",
          },
          fuentes: [
            { titulo: "Cartipàs del Districte de Nou Barris 2023-2027 (julio de 2025)", url: `${BCN}/noubarris/sites/default/files/documents/20250721_Cartipas_Nou_Barris.pdf` },
            { titulo: "Orden del día del Consell Plenari del 16 de diciembre de 2025", url: "https://media-edg.barcelona.cat/wp-content/uploads/2025/12/10131145/Ordre-del-dia-Plenar-16-desembre-2025.pdf" },
          ],
        },
      },
      { slug: "sant-andreu", nombre: "Sant Andreu", numero: 9, web: `${BCN}/santandreu` },
      { slug: "sant-marti", nombre: "Sant Martí", numero: 10, web: `${BCN}/santmarti` },
    ],
  },
  {
    ine: "28079",
    ciudad: "Madrid",
    organo: "Junta Municipal de Distrito",
    explicacion:
      "Cada uno de los 21 distritos tiene una junta municipal con un concejal presidente, nombrado por el alcalde, y 26 vocales vecinos propuestos por los grupos del Ayuntamiento según sus resultados. Las juntas gestionan lo que el Ayuntamiento les delega, sobre todo equipamientos y actividades del distrito, y su pleno vota proposiciones de los grupos.",
    fuente: { titulo: "Mapa de competencias de los distritos, Ayuntamiento de Madrid (marzo de 2026)", url: "https://transparencia.madrid.es/UnidadesDescentralizadas/Cooperacion-PublicoSocial/2_Organos_Participacion/ConsejosProximidad/Ficheros/MapaCompetencias160326.pdf" },
    distritos: [
      "Centro", "Arganzuela", "Retiro", "Salamanca", "Chamartín", "Tetuán", "Chamberí", "Fuencarral-El Pardo", "Moncloa-Aravaca", "Latina",
      "Carabanchel", "Usera", "Puente de Vallecas", "Moratalaz", "Ciudad Lineal", "Hortaleza", "Villaverde", "Villa de Vallecas", "Vicálvaro",
      "San Blas-Canillejas", "Barajas",
    ].map((nombre, i) => ({
      slug: nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      nombre,
      numero: i + 1,
    })),
  },
];

const slug = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lista = (nombres: string[]): Distrito[] => nombres.map((nombre, i) => ({ slug: slug(nombre), nombre, numero: i + 1 }));
const GENERICA = (ciudad: string, organo: string) =>
  `${ciudad} se divide en distritos para acercar la gestión a los barrios. Cada uno tiene su ${organo}, con un concejal que la preside y representantes de los grupos municipales y de las entidades vecinales. Gestionan equipamientos y actividades del distrito y pueden proponer cosas al Ayuntamiento, pero el presupuesto y las ordenanzas los aprueba el pleno de la ciudad.`;

CIUDADES_DISTRITOS.push(
  {
    ine: "46250",
    ciudad: "València",
    organo: "junta municipal de distrito",
    explicacion: GENERICA("València", "junta municipal de distrito"),
    fuente: { titulo: "Ajuntament de València", url: "https://www.valencia.es" },
    distritos: lista(["Ciutat Vella", "L'Eixample", "Extramurs", "Campanar", "La Saïdia", "El Pla del Real", "L'Olivereta", "Patraix", "Jesús", "Quatre Carreres", "Poblats Marítims", "Camins al Grau", "Algirós", "Benimaclet", "Rascanya", "Benicalap", "Pobles del Nord", "Pobles de l'Oest", "Pobles del Sud"]),
  },
  {
    ine: "41091",
    ciudad: "Sevilla",
    organo: "junta municipal de distrito",
    explicacion: GENERICA("Sevilla", "junta municipal de distrito"),
    fuente: { titulo: "Ayuntamiento de Sevilla", url: "https://www.sevilla.org" },
    distritos: lista(["Casco Antiguo", "Macarena", "Nervión", "Cerro-Amate", "Sur", "Triana", "Norte", "San Pablo-Santa Justa", "Este-Alcosa-Torreblanca", "Bellavista-La Palmera", "Los Remedios"]),
  },
  {
    ine: "50297",
    ciudad: "Zaragoza",
    organo: "junta municipal",
    explicacion:
      "Zaragoza tiene 15 juntas municipales en los distritos urbanos y juntas vecinales en los barrios rurales. Cada junta municipal la preside un concejal nombrado por la alcaldía y su pleno lo forman el presidente y diez vocales propuestos por los grupos según los votos en ese distrito. Gestionan subvenciones y actividades del distrito; el presupuesto y las ordenanzas los aprueba el pleno de la ciudad.",
    fuente: { titulo: "Distritos de Zaragoza, Ayuntamiento de Zaragoza", url: "https://zaragoza.es/sede/servicio/distrito/" },
    distritos: lista(["Actur-Rey Fernando", "Casablanca", "Casco Histórico", "Centro", "Delicias", "El Rabal", "La Almozara", "Las Fuentes", "Miralbueno", "Oliver-Valdefierro", "San José", "Santa Isabel", "Sur", "Torrero", "Universidad"]),
  },
  {
    ine: "29067",
    ciudad: "Málaga",
    organo: "junta municipal de distrito",
    explicacion: GENERICA("Málaga", "junta municipal de distrito"),
    fuente: { titulo: "Ayuntamiento de Málaga", url: "https://www.malaga.eu" },
    distritos: lista(["Centro", "Este", "Ciudad Jardín", "Bailén-Miraflores", "Palma-Palmilla", "Cruz de Humilladero", "Carretera de Cádiz", "Churriana", "Campanillas", "Puerto de la Torre", "Teatinos-Universidad"]),
  },
  {
    ine: "48020",
    ciudad: "Bilbao",
    organo: "junta de distrito",
    explicacion: GENERICA("Bilbao", "junta de distrito"),
    fuente: { titulo: "Ayuntamiento de Bilbao", url: "https://www.bilbao.eus" },
    distritos: lista(["Deusto", "Uribarri", "Otxarkoaga-Txurdinaga", "Begoña", "Ibaiondo", "Abando", "Errekalde", "Basurto-Zorroza"]),
  },
  {
    ine: "35016",
    ciudad: "Las Palmas de Gran Canaria",
    organo: "junta municipal de distrito",
    explicacion: GENERICA("Las Palmas de Gran Canaria", "junta municipal de distrito"),
    fuente: { titulo: "Ayuntamiento de Las Palmas de Gran Canaria", url: "https://www.laspalmasgc.es" },
    distritos: lista(["Vegueta, Cono Sur y Tafira", "Centro", "Isleta-Puerto-Guanarteme", "Ciudad Alta", "Tamaraceite-San Lorenzo-Tenoya"]),
  },
);

export const ciudadConDistritos = (ine: string | null) => CIUDADES_DISTRITOS.find((c) => c.ine === ine);
