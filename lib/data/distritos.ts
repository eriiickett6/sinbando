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

export const ciudadConDistritos = (ine: string | null) => CIUDADES_DISTRITOS.find((c) => c.ine === ine);
