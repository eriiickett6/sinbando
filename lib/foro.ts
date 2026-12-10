export const CATEGORIAS_FORO = [
  { slug: "actualidad", nombre: "Actualidad", texto: "Lo que está pasando esta semana: negociaciones, investidura, polémicas." },
  { slug: "corrupcion", nombre: "Corrupción y tribunales", texto: "Los casos de la web, sentencias y juicios en marcha." },
  { slug: "leyes", nombre: "Leyes y votaciones", texto: "Qué se vota en el Congreso y el Senado y qué cambia." },
  { slug: "mi-ayuntamiento", nombre: "Mi ayuntamiento", texto: "Obras, contratos y decisiones de tu pueblo, ciudad o distrito." },
  { slug: "economia", nombre: "Economía y bolsillo", texto: "Impuestos, vivienda, pensiones, ayudas y lo que proponen los partidos." },
  { slug: "propuestas", nombre: "Propuestas", texto: "Ideas para mejorar las instituciones, con argumentos." },
  { slug: "la-web", nombre: "Sobre Sin Bando", texto: "Errores, sugerencias y lo que te gustaría ver en la web." },
] as const;

export const categoriaForo = (slug: string) => CATEGORIAS_FORO.find((c) => c.slug === slug);
