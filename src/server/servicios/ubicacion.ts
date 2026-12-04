/**
 * Barrio a partir de la ubicación GPS del vendedor (ventas a domicilio).
 * Consulta OpenStreetMap (Nominatim) desde el servidor:
 *  - el navegador no tiene que hablar con otro sitio (la CSP sigue cerrada);
 *  - la app se identifica con su propio User-Agent, como pide el servicio;
 *  - se espacian las consultas (máximo una por segundo) y se recuerdan las ya hechas.
 * NO se guardan coordenadas en la base de datos: solo el nombre del barrio, si se usa como sector.
 */
import "server-only";
import { ApiError } from "@/lib/api";
import { claveCoordenadas, elegirBarrio, type DireccionMapa } from "@/lib/ubicacion";

const URL_MAPA = "https://nominatim.openstreetmap.org/reverse";
const IDENTIFICACION_APP = "GestionPerfumerias/1.0 (sistema de facturación de perfumerías)";
const ESPERA_MAXIMA_MS = 8000;
const ESPACIO_ENTRE_CONSULTAS_MS = 1100;
const MAXIMO_EN_MEMORIA = 500;

/** Barrios ya consultados (por cuadra). Se pierde al reiniciar el servidor, y está bien. */
const memoria = new Map<string, string | null>();
/** Momento desde el que se puede hacer la siguiente consulta (máximo una por segundo). */
let proximoTurno = 0;

/** Reserva el siguiente turno libre y espera a que llegue. */
async function esperarTurno() {
  const ahora = Date.now();
  const espera = Math.max(0, proximoTurno - ahora);
  proximoTurno = Math.max(ahora, proximoTurno) + ESPACIO_ENTRE_CONSULTAS_MS;
  if (espera) await new Promise((listo) => setTimeout(listo, espera));
}

async function consultarMapa(latitud: number, longitud: number): Promise<string | null> {
  await esperarTurno();
  const url = new URL(URL_MAPA);
  url.search = new URLSearchParams({
    format: "jsonv2",
    lat: String(latitud),
    lon: String(longitud),
    zoom: "18",
    addressdetails: "1",
    "accept-language": "es",
  }).toString();

  let respuesta: Response;
  try {
    respuesta = await fetch(url, {
      headers: { "User-Agent": IDENTIFICACION_APP, Accept: "application/json" },
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(503, "El servicio de mapas no respondió. Intenta de nuevo o elige el sector de la lista.");
  }
  if (!respuesta.ok) {
    throw new ApiError(503, "El servicio de mapas no está disponible ahora. Intenta en un momento o elige el sector de la lista.");
  }
  const datos = (await respuesta.json().catch(() => null)) as { address?: DireccionMapa } | null;
  return elegirBarrio(datos?.address);
}

/** Devuelve el barrio de unas coordenadas, o un error claro si el mapa no lo conoce. */
export async function barrioDeUbicacion(latitud: number, longitud: number): Promise<string> {
  const clave = claveCoordenadas(latitud, longitud);
  let barrio = memoria.get(clave);
  if (barrio === undefined) {
    barrio = await consultarMapa(latitud, longitud);
    if (memoria.size >= MAXIMO_EN_MEMORIA) memoria.delete(memoria.keys().next().value!);
    memoria.set(clave, barrio);
  }
  if (!barrio) {
    throw new ApiError(404, "El mapa no tiene el nombre del barrio de este punto. Elige el sector de la lista o agrégalo a mano.");
  }
  return barrio;
}
