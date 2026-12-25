// Negociación PP y Vox tras el 29-N. Solo lo publicado: lo que confirman los partidos y, aparte, lo que cuenta la prensa.
// Los dos partidos acordaron negociar con discreción; aquí no se especula sobre lo que no se ha publicado.
export type Fuente = { titulo: string; url: string };

export const NEGOCIACION = {
  revisado: "2026-12-25",
  escanos: { pp: 132, upn: 2, vox: 52, mayoria: 176 },
  resumen:
    "El PP ganó las elecciones del 29 de noviembre y, con Vox y UPN, suma 186 de 350 diputados: más que la mayoría absoluta. Feijóo necesita a Vox para ser investido. Los dos partidos negocian primero un programa común y después decidirán si Vox entra en el Gobierno.",

  confirmado: [
    {
      fecha: "2026-11-29",
      texto: "Elecciones generales. El PP gana con 132 escaños, Vox logra 52 y UPN, que va en coalición con el PP, 2.",
      fuente: { titulo: "Resultados tras el voto exterior (Demócrata)", url: "https://www.democrata.es/elecciones-generales-espana/nuevo-resultado-elecciones-29n-voto-cera/" },
    },
    {
      fecha: "2026-11-30",
      texto: "Pedro Sánchez dimite como secretario general del PSOE y anuncia que no recogerá su acta de diputado. Sigue como presidente en funciones hasta la investidura.",
      fuente: { titulo: "Sánchez dimite al frente del PSOE (Qué!)", url: "https://www.que.es/2026/11/30/sanchez-dimite-psoe-gestora/" },
    },
    {
      fecha: "2026-12-02",
      texto: "Feijóo y Abascal se reúnen en un hotel de Madrid y abren la negociación. En sus comunicados prometen negociar «sin cláusulas ocultas».",
      fuente: { titulo: "Feijóo y Abascal inician las negociaciones (Emol, con EFE)", url: "https://www.emol.com/noticias/Internacional/2026/12/03/1218965/feijoo-abascal-negociaciones-gobierno-espana.html" },
    },
    {
      fecha: "2026-12-05",
      texto: "El Comité Federal del PSOE nombra una gestora de 22 miembros presidida por Francina Armengol.",
      fuente: { titulo: "PSOE designa a Francina Armengol (Telesur)", url: "https://www.telesurtv.net/psoe-francina-armengol-lider-sanchez/" },
    },
    {
      fecha: "2026-12-06",
      texto: "Feijóo dice que ve «prioritario» un Gobierno de coalición con Vox, que espera cerrar el acuerdo de programa antes del 23 de diciembre y que ve muy difícil que la investidura sea antes del 6 de enero.",
      fuente: { titulo: "Feijóo ve prioritario formar un Gobierno con Vox (Diari Més)", url: "https://www.diarimes.com/es/actualidad/261206/feijoo-veu-prioritari-fer-govern-coalicio-amb-vox-i-vol-tancar-acord-programatic-abans-23-desembre_245987.html" },
    },
    {
      fecha: "2026-12-06",
      texto: "La Junta Electoral de Melilla rechaza las quejas de PP y Vox por falta de datos suficientes. El escaño de Melilla sigue siendo del PSOE.",
      fuente: { titulo: "La Junta Electoral de Melilla rechaza las quejas de PP y Vox (Demócrata)", url: "https://www.democrata.es/elecciones-generales-espana/melilla-junta-electoral-pp-vox-29n/" },
    },
    {
      fecha: "2026-12-07",
      texto: "Primer acuerdo público: PP y Vox recurrirán el resultado de Melilla ante la Junta Electoral Central y pedirán una comisión de investigación en el Congreso sobre el censo y el voto exterior.",
      fuente: { titulo: "El PP y Vox pactan investigar las garantías del sistema electoral (Diari de Tarragona)", url: "https://www.diaridetarragona.com/espana/277616/pp-vox-pactan-investigar-garantias-sistema-electoral-congreso.html" },
    },
    {
      fecha: "2026-12-08",
      texto: "Vox repite que primero hay que cerrar el programa y que, después, se hablará de quién ocupa cada cargo.",
      fuente: { titulo: "Vox intentará cerrar un acuerdo programático antes del 23 de diciembre (El Diario de Madrid)", url: "https://www.eldiariodemadrid.es/politica/vox-pp-acuerdo-programatico-antes-23-diciembre/20261208112633149027.html" },
    },
    {
      fecha: "2026-12-23",
      texto: "Se constituyen las Cortes. Cayetana Álvarez de Toledo (PP) sale elegida presidenta del Congreso con 186 votos, los de PP, Vox y UPN. Francina Armengol (PSOE) recibe 157. Pepa Millán (Vox) ocupa la vicepresidencia primera. En el Senado repite Pedro Rollán (PP).",
      fuente: { titulo: "Álvarez de Toledo preside el Congreso tras pactar PP y Vox (La Noción)", url: "https://www.lanocion.es/espanya/20261223/cayetana-alvarez-de-toledo-preside-el-congreso-tra-a3z15.html" },
    },
    {
      fecha: "2026-12-23",
      texto: "La Casa del Rey convoca la ronda de consultas para el 28 y el 29 de diciembre. Vox anuncia que apoyará la investidura de Feijóo, aunque todavía no hay acuerdo de programa cerrado.",
      fuente: { titulo: "Felipe VI convoca la ronda de consultas (elDiario.es)", url: "https://www.eldiario.es/politica/felipe-vi-convoca-ronda-consultas-investidura-28-29-diciembre-acuerdo-ahora-pp-vox_1_13757336.html" },
    },
  ],

  segunPrensa: [
    {
      texto: "Los dos partidos ya han nombrado a sus equipos negociadores, aunque no se han hecho públicos los nombres. Abascal estaría dispuesto a votar a Feijóo incluso sin un acuerdo de coalición previo.",
      fuente: { titulo: "PP y Vox abren la negociación de investidura (Moncloa.com, citando a El Mundo)", url: "https://www.moncloa.com/2026/12/06/investidura-feijoo-vox-negociacion-abascal-3482056" },
    },
    {
      texto: "El PP quiere que la investidura sea en la semana del 11 de enero. La fecha la fija la presidenta del Congreso cuando el rey proponga candidato.",
      fuente: { titulo: "El Rey fija la ronda de consultas (Demócrata)", url: "https://www.democrata.es/politica/el-rey-fija-la-ronda-de-consultas-para-los-dias-28-y-29-de-diciembre-y-activa-el-calendario-de-la-investidura/" },
    },
    {
      texto: "El PP plantea un Gobierno de 14 o 15 ministerios y repartirlos según el peso de cada partido. Ya circulan nombres de dirigentes de Vox para posibles ministerios, sin confirmación de ningún partido.",
      fuente: { titulo: "Todo lo que se sabe de la negociación (El Plural)", url: "https://www.elplural.com/politica/espana/todo-sabe-negociacion-entre-pp-vox-calendario-ministerios-lineas-rojas_806436102" },
    },
    {
      texto: "Feijóo ha anunciado su intención de suprimir el Ministerio de Vivienda y llevar esas políticas a una vicepresidencia.",
      fuente: { titulo: "Los dirigentes de Vox que suenan para los ministerios (Artículo 14)", url: "https://www.articulo14.es/politica/de-montse-lluis-a-hernandez-quero-los-dirigentes-de-vox-que-suenan-para-los-ministerios-de-feijoo-20261204.html" },
    },
  ],

  posiciones: [
    {
      partido: "Vox",
      texto: "Llega con tres reivindicaciones de su campaña: «prioridad nacional», «remigración» y desregulación. Insiste en cerrar primero el programa y después hablar de cargos.",
      fuente: { titulo: "El Plural", url: "https://www.elplural.com/politica/espana/todo-sabe-negociacion-entre-pp-vox-calendario-ministerios-lineas-rojas_806436102" },
    },
    {
      partido: "PP",
      texto: "Defiende un Gobierno de coalición con Vox «con garantías» y quiere el acuerdo de programa antes del 23 de diciembre. Feijóo se ha comprometido a ser transparente con el acuerdo.",
      fuente: { titulo: "Demócrata", url: "https://www.democrata.es/elecciones-generales-espana/pp-vox-quieren-cerrar-su-acuerdo-programatico-antes-23-diciembre-negociar-gobierno-coalicion/" },
    },
  ],

  pendiente: [
    "Si Vox entra en el Consejo de Ministros o apoya desde fuera.",
    "Qué medidas concretas tendrá el programa común.",
    "Cuántos ministerios tendrá cada partido y quién los ocupará.",
    "La fecha del debate de investidura.",
  ],

  calendario: [
    { fecha: "2026-12-28", texto: "Primer día de la ronda de consultas del rey con los partidos." },
    { fecha: "2026-12-29", texto: "Segundo día de consultas. Feijóo la cierra." },
    { fecha: "2027-01", texto: "Investidura de Feijóo, que el PP sitúa en la semana del 11 de enero. No hay fecha oficial." },
  ],
};
