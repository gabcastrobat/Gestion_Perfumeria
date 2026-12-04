import assert from "node:assert/strict";
import { test } from "node:test";
import { claveCoordenadas, elegirBarrio, mensajeErrorGps } from "./ubicacion";
import { coordenadasSchema } from "./validaciones";

test("elige el nivel más pequeño que exista", () => {
  assert.equal(elegirBarrio({ neighbourhood: "Las Cuadras", suburb: "Comuna 1", city: "Pasto" }), "Las Cuadras");
  assert.equal(elegirBarrio({ suburb: "Torobajo", city: "Pasto" }), "Torobajo");
  assert.equal(elegirBarrio({ quarter: "Palermo" }), "Palermo");
});

test("quita el prefijo Barrio y los espacios de más", () => {
  assert.equal(elegirBarrio({ neighbourhood: "  Barrio   Las  Cuadras " }), "Las Cuadras");
  assert.equal(elegirBarrio({ suburb: "Urbanización Villa Lucía" }), "Villa Lucía");
  assert.equal(elegirBarrio({ suburb: "Conjunto Residencial Altamira" }), "Altamira");
});

test("sin barrio devuelve null (solo ciudad o calle no sirven como sector)", () => {
  assert.equal(elegirBarrio({ road: "Calle 18", city: "Pasto" }), null);
  assert.equal(elegirBarrio({ neighbourhood: "   " }), null);
  assert.equal(elegirBarrio(undefined), null);
});

test("el nombre nunca pasa de 80 caracteres", () => {
  assert.equal(elegirBarrio({ neighbourhood: "x".repeat(200) })?.length, 80);
});

test("la clave de memoria agrupa ubicaciones de la misma cuadra", () => {
  assert.equal(claveCoordenadas(1.214213, -77.278512), claveCoordenadas(1.214238, -77.278489));
  assert.notEqual(claveCoordenadas(1.2142, -77.2785), claveCoordenadas(1.2152, -77.2785));
});

test("coordenadas: acepta texto numérico y rechaza valores imposibles", () => {
  assert.deepEqual(coordenadasSchema.parse({ lat: "1.2142", lon: "-77.2785" }), { lat: 1.2142, lon: -77.2785 });
  assert.equal(coordenadasSchema.safeParse({ lat: "95", lon: "0" }).success, false);
  assert.equal(coordenadasSchema.safeParse({ lat: "1", lon: "abc" }).success, false);
  assert.equal(coordenadasSchema.safeParse({}).success, false);
});

test("cada error del GPS tiene un mensaje en español", () => {
  for (const codigo of [1, 2, 3, 99]) assert.ok(mensajeErrorGps(codigo).length > 20);
});
