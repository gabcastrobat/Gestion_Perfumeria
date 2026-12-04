/**
 * Sectores de la ciudad con los que empieza cada local.
 * - Los locales NUEVOS los reciben al crearse (servicio de locales).
 * - Los locales que ya existían los reciben con:  npm run db:seed-sectores
 * Después cada local los administra a su gusto (renombrar, desactivar, agregar más).
 */
export const SECTORES_INICIALES = [
  "Las Américas",
  "Centro",
  "Panamericana",
  "Parque Bolívar",
  "Universidad de Nariño",
  "Av. Estudiantes",
  "Terminal",
  "Mercado",
  "Sur",
  "Chapal",
  "Lorenzo",
  "Parque Infantil",
  "Valle de Atriz",
] as const;
