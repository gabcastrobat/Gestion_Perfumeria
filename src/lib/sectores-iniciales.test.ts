import assert from "node:assert/strict";
import { test } from "node:test";
import { SECTORES_INICIALES } from "./sectores-iniciales";
import { agregarSectoresSchema, agregarSectorSchema } from "./validaciones";

/** Igual que en la BD (índice único por lower(nombre)) y sin importar tildes. */
const clave = (nombre: string) => nombre.toLocaleLowerCase("es").normalize("NFD").replace(/\p{Diacritic}/gu, "");

test("los sectores iniciales no se repiten", () => {
  const claves = SECTORES_INICIALES.map(clave);
  assert.equal(new Set(claves).size, claves.length);
});

test("los sectores iniciales pasan la validación de nombres", () => {
  assert.equal(agregarSectoresSchema.safeParse({ nombres: [...SECTORES_INICIALES] }).success, true);
});

test("agregar un sector desde la factura limpia espacios y exige el nombre", () => {
  assert.deepEqual(agregarSectorSchema.parse({ nombre: "  Torobajo " }), { nombre: "Torobajo" });
  assert.equal(agregarSectorSchema.safeParse({ nombre: "   " }).success, false);
  assert.equal(agregarSectorSchema.safeParse({ nombre: "x".repeat(81) }).success, false);
});
