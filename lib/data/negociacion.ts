// Negociación PP y Vox tras el 29-N. Solo lo publicado: lo que confirman los partidos y, aparte, lo que cuenta la prensa.
// Los dos partidos acordaron negociar con discreción; aquí no se especula sobre lo que no se ha publicado.
export type Fuente = { titulo: string; url: string };

export const NEGOCIACION = {
  revisado: "2027-01-02",
  escanos: { pp: 132, upn: 2, vox: 52, mayoria: 176 },
  resumen:
    "El rey ha propuesto a Alberto Núñez Feijóo como candidato a presidente. El debate de investidura será el 12 y el 13 de enero de 2027. PP, UPN y Vox suman 186 de 350 diputados y los tres han dicho que votarán a favor. El programa común sigue sin cerrar y Vox no ha decidido si entrará en el Gobierno.",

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
      fecha: "2026-12-11",
      texto: "La Junta Electoral Central rechaza por unanimidad los recursos de PP y Vox sobre Melilla. El escaño sigue siendo del PSOE.",
      fuente: { titulo: "La JEC rechaza los recursos sobre Melilla (Polling Forecast)", url: "https://www.pollingforecast.com/es/news/1462/la-jec-rechaza-los-recursos-del-pp-y-vox-sobre-melilla?lang=es" },
    },
    {
      fecha: "2026-12-15",
      texto: "Vox recurre al Tribunal Supremo y pide repetir las elecciones en Melilla. El PP no se suma.",
      fuente: { titulo: "El Supremo deberá resolver antes de Reyes (El Debate)", url: "https://www.eldebate.com/espana/20261221/supremo-da-cuatro-dias-fiscalia-debera-resolver-antes-reyes-anula-elecciones-melilla_493983.html" },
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
    {
      fecha: "2026-12-26",
      texto: "Pasa el plazo que se había puesto Feijóo sin acuerdo de programa. Los dos partidos dicen que ya no hay calendario fijo. Abascal garantiza los votos de Vox para la investidura, pero no si su partido entrará en el Gobierno.",
      fuente: { titulo: "PP y Vox alargan los plazos (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/26/pp-y-vox-alargan-los-plazos-para-su-pacto-programatico-mientras-abascal-mantiene-la-incognita-de-si-gobernara-con-feijoo/" },
    },
    {
      fecha: "2026-12-28",
      texto: "Primer día de consultas. UPN confirma que votará sí. El PNV dice que no apoyará un Gobierno que dependa de Vox. Coalición Canaria y Primero Canarias no han decidido. Compromís y Frente Amplio rechazan la investidura.",
      fuente: { titulo: "Feijóo afronta la investidura (Mundiario)", url: "https://www.mundiario.com/politica/feijoo-afronta-investidura-unico-upn-rechazo-frente-amplio-compromis-pnv/20261229101801461149.html" },
    },
    {
      fecha: "2026-12-29",
      texto: "El rey propone a Feijóo como candidato a la Presidencia, después de recibir a Vox, PSOE y PP. Lo comunica la presidenta del Congreso.",
      fuente: { titulo: "El rey propone a Feijóo (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/29/el-rey-propone-a-feijoo-que-se-someta-al-debate-de-investidura-para-ser-designado-presidente-del-gobierno/" },
    },
    {
      fecha: "2026-12-29",
      texto: "La presidenta del Congreso convoca el debate de investidura para el martes 12 y el miércoles 13 de enero de 2027.",
      fuente: { titulo: "Investidura el 12 y 13 de enero (Demócrata)", url: "https://www.democrata.es/politica/ampliacion-alvarez-de-toledo-fija-para-el-12-y-13-de-enero-la-investidura-de-feijoo-en-el-congreso/" },
    },
    {
      fecha: "2026-12-29",
      texto: "El Supremo rechaza el recurso de Vox y da por válidos los resultados de Melilla. No habrá que repetir las elecciones y el escaño sigue siendo del PSOE. Contra la sentencia no cabe recurso, aunque Vox puede pedir amparo al Constitucional.",
      fuente: { titulo: "El Supremo valida los resultados en Melilla (Infobae)", url: "https://www.infobae.com/espana/2026/12/29/el-supremo-aprueba-los-resultados-del-29-n-en-melilla-y-rechaza-el-recurso-de-vox-que-reclamaba-la-repeticion-electoral/" },
    },
    {
      fecha: "2026-12-31",
      texto: "Feijóo escribe a los grupos del Congreso para reunirse con ellos a partir del 7 de enero. El PP deja fuera a EH Bildu. El PSOE irá. ERC, BNG y Compromís lo rechazan y Junts no prevé acudir, según fuentes del partido.",
      fuente: { titulo: "Feijóo abre ronda con los grupos menos Bildu (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/31/feijoo-abre-ronda-con-los-grupos-menos-bildu-a-la-que-erc-junts-compromis-y-bng-no-iran/" },
    },
  ],

  segunPrensa: [
    {
      texto: "Fuentes de Vox piden garantías para no perder peso si entran en el Gobierno y ven conveniente un comité de arbitraje que trate los desacuerdos. El PP quiere que Vox se comprometa a aprobar cinco Presupuestos. Vox no quiere apoyarlos por adelantado.",
      fuente: { titulo: "Recta final de la negociación (Infobae, con Europa Press, 2 de enero)", url: "https://www.infobae.com/espana/agencias/2027/01/02/feijoo-y-abascal-afrontan-la-recta-final-de-su-negociacion-mientras-vox-pide-garantias-por-temor-a-perder-peso-politico/" },
    },
    {
      texto: "Los puntos que más cuestan son tres: la «remigración», la «prioridad nacional» y la política exterior. El programa incluiría aprobar los Presupuestos cada año. Vox prevé decir en la primera quincena de enero si entra en el Gobierno.",
      fuente: { titulo: "PP y Vox alargan los plazos (Infobae, con agencias)", url: "https://www.infobae.com/espana/agencias/2026/12/26/pp-y-vox-alargan-los-plazos-para-su-pacto-programatico-mientras-abascal-mantiene-la-incognita-de-si-gobernara-con-feijoo/" },
    },
    {
      texto: "Los dos partidos ya han nombrado a sus equipos negociadores, aunque no se han hecho públicos los nombres. Abascal estaría dispuesto a votar a Feijóo incluso sin un acuerdo de coalición previo.",
      fuente: { titulo: "PP y Vox abren la negociación de investidura (Moncloa.com, citando a El Mundo)", url: "https://www.moncloa.com/2026/12/06/investidura-feijoo-vox-negociacion-abascal-3482056" },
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
      partido: "PP",
      texto: "Votará sí. Feijóo dice que prefiere un Gobierno de coalición con Vox porque cree que da más estabilidad, y que la negociación avanza bien. Presentará su programa en el debate.",
      fuente: { titulo: "La Portada de Extremadura, 29 de diciembre", url: "https://www.laportadadeextremadura.com/actualidad/nacional/feijoo-se-sometera-a-la-investidura-los-dias-12-y-13-de-enero-con-la-intencion-de-formar-un-gobierno-de-coalicion-con-vox_10759_102.html" },
    },
    {
      partido: "Vox",
      texto: "Votará sí con sus 52 diputados. Abascal dice que las posiciones con el PP aún son «muy distantes» en varios temas, como la política exterior. Deja abierto entrar en el Gobierno o apoyarlo desde fuera.",
      fuente: { titulo: "Infobae, con EFE, 29 de diciembre", url: "https://www.infobae.com/espana/agencias/2026/12/29/abascal-confirma-al-rey-su-apoyo-a-feijoo-aunque-sus-posiciones-aun-son-muy-distantes/" },
    },
    {
      partido: "Vox, sobre el programa",
      texto: "Llega con tres reivindicaciones de su campaña: «prioridad nacional», «remigración» y desregulación.",
      fuente: { titulo: "Infobae, con agencias, 26 de diciembre", url: "https://www.infobae.com/espana/agencias/2026/12/26/pp-y-vox-alargan-los-plazos-para-su-pacto-programatico-mientras-abascal-mantiene-la-incognita-de-si-gobernara-con-feijoo/" },
    },
    {
      partido: "PP, sobre inmigración",
      texto: "Habla de expulsar a extranjeros que cometan delitos. Liga la «prioridad nacional» al arraigo y a la ley actual.",
      fuente: { titulo: "Infobae, con agencias, 26 de diciembre", url: "https://www.infobae.com/espana/agencias/2026/12/26/pp-y-vox-alargan-los-plazos-para-su-pacto-programatico-mientras-abascal-mantiene-la-incognita-de-si-gobernara-con-feijoo/" },
    },
    {
      partido: "UPN",
      texto: "Votará sí, como pactó con el PP. Avisa de que eso no le obliga a apoyar medidas que vea malas para Navarra.",
      fuente: { titulo: "Actualidad 24, 28 de diciembre", url: "https://www.a24.es/2026/12/28/primera-jornada-de-consultas-en-zarzuela-upn-apoya-a-feijoo-los-canarios-ponen-condiciones-y-el-pnv-dice-no/" },
    },
    {
      partido: "PSOE",
      texto: "Votará no. Lo confirmó Francina Armengol después de ver al rey.",
      fuente: { titulo: "Estrella Digital, 29 de diciembre", url: "https://www.estrelladigital.es/espana/armengol-confirma-rey-que-psoe-votara-investidura-feijoo/20261229143729455977.html" },
    },
    {
      partido: "PNV",
      texto: "Votará no, porque el Gobierno dependería de Vox.",
      fuente: { titulo: "Actualidad 24, 28 de diciembre", url: "https://www.a24.es/2026/12/28/primera-jornada-de-consultas-en-zarzuela-upn-apoya-a-feijoo-los-canarios-ponen-condiciones-y-el-pnv-dice-no/" },
    },
    {
      partido: "Coalición Canaria y Primero Canarias",
      texto: "No lo han decidido. Dependerá de los compromisos de Feijóo con Canarias.",
      fuente: { titulo: "Mundiario, 29 de diciembre", url: "https://www.mundiario.com/politica/feijoo-afronta-investidura-unico-upn-rechazo-frente-amplio-compromis-pnv/20261229101801461149.html" },
    },
    {
      partido: "Frente Amplio y Compromís",
      texto: "Rechazan la investidura de Feijóo.",
      fuente: { titulo: "Mundiario, 29 de diciembre", url: "https://www.mundiario.com/politica/feijoo-afronta-investidura-unico-upn-rechazo-frente-amplio-compromis-pnv/20261229101801461149.html" },
    },
    {
      partido: "ERC, Junts, EH Bildu, BNG y Adelante Andalucía",
      texto: "Anunciaron que no irían a la ronda de consultas del rey.",
      fuente: { titulo: "Política de España, 26 de diciembre", url: "https://politicadeespana.com/noticias/rey-ronda-consultas-28-29-diciembre-investidura-feijoo/" },
    },
  ],

  pendiente: [
    "Si Vox entra en el Consejo de Ministros o apoya desde fuera.",
    "Qué medidas concretas tendrá el programa común.",
    "Cuántos ministerios tendrá cada partido y quién los ocupará.",
    "Qué votarán Coalición Canaria y Primero Canarias.",
    "Si Vox acude al Constitucional por Melilla.",
  ],

  calendario: [
    { fecha: "2027-01-04", texto: "Acaba el plazo para registrar los grupos del Congreso, a las 18:00." },
    { fecha: "2027-01-07", texto: "La Mesa del Congreso prevé revisar los grupos. Feijóo empieza sus reuniones con ellos." },
    { fecha: "2027-01-12", texto: "Empieza el debate de investidura a las 12:00. Feijóo presenta su programa y por la tarde hablan los grupos." },
    { fecha: "2027-01-13", texto: "Primera votación, prevista hacia el mediodía. Hacen falta 176 síes." },
    { fecha: "2027-01-15", texto: "Segunda votación, solo si no se llega a 176 en la primera. Basta con más síes que noes." },
  ],
};
