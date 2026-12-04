/**
 * GET /api/sectores — Sectores activos del local del vendedor (para la factura).
 * POST — El vendedor agrega una zona que no está en la lista: { nombre: string }.
 */
import { comoVendedor, leerCuerpo, manejador, ok } from "@/lib/api";
import { agregarSectorSchema } from "@/lib/validaciones";
import { agregarSectorDesdeFactura, listarSectores } from "@/server/servicios/sectores";

export const GET = manejador("VENDEDOR", async ({ usuario }) => {
  const { localId } = comoVendedor(usuario);
  return ok({ sectores: await listarSectores(localId, { soloActivos: true }) });
});

export const POST = manejador("VENDEDOR", async ({ req, usuario }) => {
  const { localId } = comoVendedor(usuario);
  const { nombre } = await leerCuerpo(req, agregarSectorSchema);
  return ok(await agregarSectorDesdeFactura(localId, nombre), 201);
});
