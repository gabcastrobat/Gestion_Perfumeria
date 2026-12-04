/**
 * GET /api/ubicacion/barrio?lat=&lon= — Barrio donde está el vendedor (venta a domicilio).
 * Solo responde el nombre; las coordenadas no se guardan.
 */
import { manejador, ok } from "@/lib/api";
import { coordenadasSchema, parametros } from "@/lib/validaciones";
import { REGLAS, registrarIntento, verificarBloqueo } from "@/server/servicios/limite-intentos";
import { barrioDeUbicacion } from "@/server/servicios/ubicacion";

export const GET = manejador("VENDEDOR", async ({ req, usuario }) => {
  const { lat, lon } = coordenadasSchema.parse(parametros(req.nextUrl.searchParams));
  const clave = `ubicacion:usuario:${usuario.id}`;
  await verificarBloqueo([clave]);
  await registrarIntento(clave, REGLAS.ubicacionPorUsuario);
  return ok({ barrio: await barrioDeUbicacion(lat, lon) });
});
