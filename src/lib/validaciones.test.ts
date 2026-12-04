/** Pruebas de los mensajes de validación del cliente. Ejecutar con: npm test */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clienteSchema } from "./validaciones";

function mensajes(datos: Record<string, string>) {
  const r = clienteSchema.safeParse(datos);
  assert.equal(r.success, false);
  return Object.fromEntries(r.error!.issues.map((i) => [String(i.path[0]), i.message]));
}

describe("clienteSchema", () => {
  it("concuerda el género del mensaje de obligatorio", () => {
    const m = mensajes({ identificacion: "12345", nombre: "", telefono: "3001234567", direccion: "", sector: "" });
    assert.equal(m.direccion, "La dirección es obligatoria.");
    assert.equal(m.nombre, "El nombre del cliente es obligatorio.");
    assert.equal(m.sector, "El sector es obligatorio.");
  });
  it("concuerda el género del mensaje de demasiado largo", () => {
    const m = mensajes({ identificacion: "12345", nombre: "Ana", telefono: "3001234567", direccion: "x".repeat(161), sector: "Centro" });
    assert.equal(m.direccion, "La dirección es demasiado larga.");
  });
  it("la empresa es opcional: si no viene queda vacía", () => {
    const r = clienteSchema.parse({ identificacion: "12345", nombre: "Ana", telefono: "3001234567", direccion: "Calle 1", sector: "Centro" });
    assert.equal(r.empresa, "");
  });
  it("guarda la empresa sin espacios sobrantes y limita su largo", () => {
    const datos = { identificacion: "12345", nombre: "Ana", telefono: "3001234567", direccion: "Calle 1", sector: "Centro" };
    assert.equal(clienteSchema.parse({ ...datos, empresa: "  Almacenes Éxito  " }).empresa, "Almacenes Éxito");
    assert.equal(mensajes({ ...datos, empresa: "x".repeat(121) }).empresa, "La empresa es demasiado larga.");
  });
});
