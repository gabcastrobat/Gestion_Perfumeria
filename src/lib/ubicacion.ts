/**
 * Ubicación del vendedor (venta a domicilio): del GPS del celular al nombre del barrio.
 * Funciones puras compartidas por el servidor y el navegador (sin llamadas a internet).
 */

/** Partes de la dirección que devuelve OpenStreetMap (Nominatim, `addressdetails=1`). */
export type DireccionMapa = Partial<Record<string, string>>;

/** Del más pequeño al más grande: se usa el primero que exista. */
const NIVELES_BARRIO = ["neighbourhood", "suburb", "quarter", "residential"] as const;

/** Largo máximo de un nombre de sector (igual que en validaciones). */
const LARGO_MAXIMO = 80;

/**
 * Elige el nombre del barrio de una dirección del mapa.
 * Quita el prefijo "Barrio"/"Urbanización"/"Conjunto" que a veces trae el nombre
 * ("Barrio Las Cuadras" → "Las Cuadras"). Devuelve null si no hay barrio.
 */
export function elegirBarrio(direccion: DireccionMapa | null | undefined): string | null {
  if (!direccion) return null;
  for (const nivel of NIVELES_BARRIO) {
    const nombre = direccion[nivel]
      ?.trim()
      .replace(/\s+/g, " ")
      .replace(/^(barrio|urbanizaci[oó]n|conjunto( residencial)?)\s+/i, "");
    if (nombre) return nombre.slice(0, LARGO_MAXIMO);
  }
  return null;
}

/**
 * Clave para guardar en memoria barrios ya consultados: 4 decimales ≈ 11 metros.
 * Así dos ventas en la misma cuadra no vuelven a consultar el mapa.
 */
export function claveCoordenadas(latitud: number, longitud: number): string {
  return `${latitud.toFixed(4)},${longitud.toFixed(4)}`;
}

/** Mensajes para los errores del GPS del navegador (GeolocationPositionError.code). */
export function mensajeErrorGps(codigo: number): string {
  switch (codigo) {
    case 1:
      return "No diste permiso para usar tu ubicación. Actívalo en los ajustes del navegador (ícono del candado junto a la dirección) e intenta de nuevo.";
    case 2:
      return "No se pudo saber dónde estás. Revisa que el GPS del celular esté encendido e intenta de nuevo.";
    case 3:
      return "El GPS tardó demasiado. Intenta de nuevo, mejor cerca de una ventana o al aire libre.";
    default:
      return "No se pudo leer tu ubicación. Intenta de nuevo o elige el sector de la lista.";
  }
}
