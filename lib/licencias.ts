// Licencias que sirven para una web con anuncios y que recorta las fotos. Las NC (no comercial) y ND (sin cambios) no valen.
export const LICENCIAS: Record<string, { nombre: string; url?: string }> = {
  "cc-by-4": { nombre: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/deed.es" },
  "cc-by-sa-4": { nombre: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/deed.es" },
  "cc-by-3": { nombre: "CC BY 3.0", url: "https://creativecommons.org/licenses/by/3.0/deed.es" },
  "cc-by-sa-3": { nombre: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/deed.es" },
  "cc-by-2": { nombre: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/deed.es" },
  "cc-by-sa-2": { nombre: "CC BY-SA 2.0", url: "https://creativecommons.org/licenses/by-sa/2.0/deed.es" },
  cc0: { nombre: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/deed.es" },
  "dominio-publico": { nombre: "Dominio público" },
  permiso: { nombre: "Con permiso del autor" },
};
