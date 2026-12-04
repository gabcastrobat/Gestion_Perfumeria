/**
 * Agrega los sectores iniciales de la ciudad (ver src/lib/sectores-iniciales.ts)
 * a TODOS los locales que ya existen.  Ejecutar con:
 *   npm run db:seed-sectores
 *
 * Los locales nuevos ya los reciben al crearse; esto es para los anteriores.
 * Se puede repetir sin duplicar nada:
 *  - Un sector que ya existe en el local (sin importar mayúsculas) se deja como está.
 *  - Si el administrador desactivó alguno, sigue desactivado.
 * No toca facturas, clientes ni ningún otro dato.
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { SECTORES_INICIALES } from "../lib/sectores-iniciales";
import * as schema from "./schema";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });
  const { locales, sectores } = schema;

  try {
    const listaLocales = await db.select({ id: locales.id, nombre: locales.nombre }).from(locales).orderBy(locales.nombre);
    if (!listaLocales.length) {
      console.log("Todavía no hay locales: los sectores se agregan solos al crear cada local.");
      return;
    }

    for (const local of listaLocales) {
      // El índice único (local, lower(nombre)) descarta los que ya existen.
      const nuevos = await db
        .insert(sectores)
        .values(SECTORES_INICIALES.map((nombre) => ({ localId: local.id, nombre })))
        .onConflictDoNothing()
        .returning({ id: sectores.id });
      const yaEstaban = SECTORES_INICIALES.length - nuevos.length;
      console.log(`✔ ${local.nombre}: ${nuevos.length} sectores agregados${yaEstaban ? `, ${yaEstaban} ya estaban` : ""}.`);
    }
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("✖ Error agregando los sectores:", error);
  process.exit(1);
});
