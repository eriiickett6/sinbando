// Contratos que licitan los ayuntamientos (obras, servicios, suministros), con su importe.
// Fuente: Plataforma de Contratación del Sector Público, sindicación ATOM de licitaciones
// (https://contrataciondelestado.es/sindicacion/sindicacion_643/licitacionesPerfilesContratanteCompleto3.atom).
// El fichero trae las 500 últimas actualizaciones y enlaza ("next") con las anteriores.
// Cada noche se leen solo las páginas nuevas desde la última vez; la primera vez, los últimos DIAS_INICIALES días.
import { XMLParser } from "fast-xml-parser";
import { descargar, guardar, leer, limpiar, log } from "./comun.mjs";

const INICIO = "https://contrataciondelestado.es/sindicacion/sindicacion_643/licitacionesPerfilesContratanteCompleto3.atom";
const DIAS_INICIALES = Number(process.env.CONTRATOS_DIAS ?? 45);
const MAX_PAGINAS = Number(process.env.CONTRATOS_PAGINAS ?? 250);
const GUARDAR_DIAS = 400;
const POR_MUNICIPIO = 150;

const TIPOS = { 1: "Suministros", 2: "Servicios", 3: "Obras", 21: "Gestión de servicios públicos", 22: "Concesión de servicios", 31: "Concesión de obras", 40: "Colaboración público-privada", 7: "Administrativo especial", 8: "Privado", 50: "Patrimonial" };
const ESTADOS = { PRE: "Anuncio previo", PUB: "En plazo", EV: "Pendiente de adjudicar", ADJ: "Adjudicado", RES: "Resuelto", ANUL: "Anulado" };

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", removeNSPrefix: true, textNodeName: "#t", isArray: (n) => ["entry", "link", "PartyIdentification", "TenderResult", "deleted-entry"].includes(n) });

const texto = (v) => limpiar(typeof v === "object" && v !== null ? v["#t"] : v);
const numero = (v) => {
  const n = Number(texto(v));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Código INE (5 cifras) de un órgano de contratación municipal, por su DIR3 (L01 + INE + control) o su NIF (P + INE + ...). */
export function ineDe(party) {
  for (const p of party?.PartyIdentification ?? []) {
    const id = texto(p.ID);
    const esquema = p.ID?.["@schemeName"] ?? "";
    if (/^L01\d{6}$/.test(id) && (!esquema || esquema === "DIR3")) return id.slice(3, 8);
    if (/^P\d{7}[A-Z]$/.test(id) && (!esquema || esquema === "NIF")) return id.slice(1, 6);
  }
  return null;
}

export function leerPagina(xml) {
  const feed = parser.parse(xml).feed ?? {};
  const siguiente = (feed.link ?? []).find((l) => l["@rel"] === "next")?.["@href"] ?? null;
  const contratos = [];
  for (const e of feed.entry ?? []) {
    const c = e.ContractFolderStatus;
    if (!c) continue;
    const lcp = c.LocatedContractingParty ?? {};
    const ine = ineDe(lcp.Party);
    if (!ine) continue;
    const proyecto = c.ProcurementProject ?? {};
    const res = (c.TenderResult ?? [])[0];
    const ganador = res?.WinningParty?.PartyName?.Name;
    const adjudicado = res?.AwardedTenderedProject?.LegalMonetaryTotal;
    const enlace = (e.link ?? []).find((l) => !l["@rel"] || l["@rel"] === "alternate")?.["@href"] ?? null;
    contratos.push({
      id: texto(e.id),
      ine,
      organo: texto(lcp.Party?.PartyName?.Name),
      titulo: texto(proyecto.Name) || texto(e.title),
      tipo: TIPOS[texto(proyecto.TypeCode)] ?? null,
      estado: ESTADOS[texto(c.ContractFolderStatusCode)] ?? texto(c.ContractFolderStatusCode),
      importe: numero(proyecto.BudgetAmount?.TaxExclusiveAmount) ?? numero(proyecto.BudgetAmount?.TotalAmount),
      adjudicatario: ganador ? texto(ganador) : null,
      importeAdjudicado: numero(adjudicado?.TaxExclusiveAmount) ?? numero(adjudicado?.PayableAmount),
      actualizado: texto(e.updated).slice(0, 10),
      enlace,
    });
  }
  const fechas = (feed.entry ?? []).map((e) => texto(e.updated)).filter(Boolean).sort();
  return { siguiente, contratos, masAntigua: fechas[0] ?? null };
}

export async function todo() {
  try {
    const previo = (await leer("contratos/municipios.json")) ?? { municipios: {} };
    const hasta = previo.ultimaFecha ?? new Date(Date.now() - DIAS_INICIALES * 864e5).toISOString();
    const nuevos = [];
    let url = INICIO;
    let paginas = 0;
    let masReciente = null;
    while (url && paginas < MAX_PAGINAS) {
      const { siguiente, contratos, masAntigua } = leerPagina(await descargar(url));
      paginas++;
      nuevos.push(...contratos);
      for (const c of contratos) if (!masReciente || c.actualizado > masReciente) masReciente = c.actualizado;
      if (!masAntigua || masAntigua < hasta) break;
      url = siguiente;
    }
    // Se mezcla con lo anterior: una licitación actualizada sustituye a su versión vieja.
    const corte = new Date(Date.now() - GUARDAR_DIAS * 864e5).toISOString().slice(0, 10);
    const porMunicipio = previo.municipios;
    for (const c of nuevos) {
      const lista = (porMunicipio[c.ine] ??= []);
      const i = lista.findIndex((x) => x.id === c.id);
      if (i < 0) lista.push(c);
      else if (lista[i].actualizado <= c.actualizado) lista[i] = c;
    }
    let total = 0;
    for (const [ine, lista] of Object.entries(porMunicipio)) {
      const quedan = lista.filter((c) => c.actualizado >= corte).sort((a, b) => b.actualizado.localeCompare(a.actualizado)).slice(0, POR_MUNICIPIO);
      if (quedan.length) porMunicipio[ine] = quedan;
      else delete porMunicipio[ine];
      total += quedan.length;
    }
    await guardar("contratos/municipios.json", {
      actualizado: new Date().toISOString(),
      fuente: INICIO,
      ultimaFecha: new Date().toISOString(),
      municipios: porMunicipio,
    });
    log(`Contratos: ${paginas} páginas leídas, ${nuevos.length} licitaciones municipales nuevas; ${total} guardadas de ${Object.keys(porMunicipio).length} ayuntamientos`);
  } catch (err) {
    log(`Contratos: ERROR ${err.message}`);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await todo();
