// Datos fijos de contexto para el Senado y los ayuntamientos, con su fuente.
// Se muestran siempre; los datos completos (cada senador, cada concejal) llegan con la importación diaria.

export const SENADO = {
  elegidos: 208,
  mayoria: 134,
  resultado2026: [
    { clave: "pp", siglas: "PP", senadores: 126 },
    { clave: "upn", siglas: "UPN-PP", senadores: 2 },
  ],
  resumen:
    "En las elecciones del 29 de noviembre de 2026 el PP logró 126 senadores, seis más que en 2023, y UPN, en coalición con él, otros 2. Con los senadores que designan los parlamentos autonómicos, el PP supera la mayoría absoluta. Vox no sacó ningún senador por elección, pero conserva los 5 que le corresponden por designación autonómica.",
  tresQuintos:
    "PP y Vox juntos no llegan a los tres quintos de la Cámara, la mayoría reforzada que hace falta, por ejemplo, para algunos nombramientos del Tribunal Constitucional.",
  fuente: { titulo: "El PP revalida su mayoría en el Senado pero no alcanza los tres quintos con Vox (El Salto)", url: "https://www.elsaltodiario.com/elecciones/pp-revalida-mayoria-senado" },
  funciones: [
    { titulo: "Revisa las leyes", texto: "Todas las leyes que aprueba el Congreso pasan por el Senado, que puede enmendarlas o vetarlas. El Congreso tiene la última palabra: puede levantar el veto." },
    { titulo: "Es la cámara de los territorios", texto: "Cada provincia elige 4 senadores (las islas y Ceuta y Melilla, menos) y cada parlamento autonómico designa otros según su población." },
    { titulo: "Nombramientos", texto: "Elige a parte de los miembros del Tribunal Constitucional y del Consejo General del Poder Judicial, que necesitan tres quintos." },
    { titulo: "Artículo 155", texto: "Si una comunidad incumple la Constitución, el Gobierno necesita la mayoría absoluta del Senado para intervenirla." },
  ],
};

export const MUNICIPALES_2023 = {
  fecha: "2023-05-28",
  proximas: "2027-05-23",
  municipios: 8132,
  partidos: [
    { clave: "pp", siglas: "PP", votos: 7_054_887, porcentaje: 31.53, concejales: 23_412 },
    { clave: "psoe", siglas: "PSOE", votos: 6_291_812, porcentaje: 28.12, concejales: 20_784 },
    { clave: "vox", siglas: "Vox", porcentaje: 7.1, concejales: 1_663 },
  ],
  capitales: "El PP fue el más votado en 28 de las 50 capitales de provincia, 17 más que en 2019, y en la mitad de ellas con mayoría absoluta.",
  fuentes: [
    { titulo: "Resultados de las municipales 2023 en toda España (Libertad Digital)", url: "https://www.libertaddigital.com/temas/elecciones-municipales-y-autonomicas-2023/municipales/" },
    { titulo: "Resultado de las elecciones municipales 2023 (Newtral)", url: "https://www.newtral.es/resultado-elecciones-municipales-2023/20230528/" },
    { titulo: "España ratifica su giro a la derecha (Emol, con EFE)", url: "https://www.emol.com/noticias/Internacional/2023/05/28/1096426/espana-ratifica-giro-derecha-conservador.html" },
  ],
  dondeSePublica: [
    { titulo: "Los plenos y sus actas", texto: "Los plenos son públicos: cualquiera puede ir o, en muchos ayuntamientos, verlos en directo. Las actas con cada acuerdo y quién votó qué se cuelgan en la sede electrónica o el portal de transparencia del ayuntamiento." },
    { titulo: "Ordenanzas y presupuestos", texto: "Para entrar en vigor tienen que publicarse en el Boletín Oficial de la Provincia (BOP). Ahí salen las tasas, los impuestos municipales y el presupuesto de cada año." },
    { titulo: "Contratos", texto: "Las obras y servicios que contrata un ayuntamiento se publican en la Plataforma de Contratación del Sector Público o en la plataforma de su comunidad." },
    { titulo: "Cuentas", texto: "Cada ayuntamiento entrega sus cuentas anuales al Tribunal de Cuentas, que las publica en su portal de rendición de cuentas." },
  ],
  enlaces: [
    { titulo: "Plataforma de Contratación del Sector Público", url: "https://contrataciondelestado.es" },
    { titulo: "Rendición de cuentas de las entidades locales", url: "https://www.rendiciondecuentas.es" },
  ],
  comoFunciona: [
    { titulo: "El pleno", texto: "Los vecinos eligen a los concejales cada cuatro años. Su número depende de la población: 5 en un pueblo pequeño y hasta 57 en Madrid." },
    { titulo: "El alcalde", texto: "Lo eligen los concejales. Si nadie tiene mayoría absoluta, es alcalde quien encabeza la lista más votada." },
    { titulo: "Moción de censura", texto: "La mayoría absoluta del pleno puede cambiar de alcalde votando a otro candidato." },
    { titulo: "Pueblos pequeños", texto: "En los municipios de menos de 100 habitantes funciona el concejo abierto: deciden los vecinos reunidos en asamblea." },
  ],
};
