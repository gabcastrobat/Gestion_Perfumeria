/**
 * Botón "Agregar sector" de la factura: el vendedor crea una zona que no está en la lista.
 * Queda guardada en el local (la ve también el administrador) y elegida en la factura.
 * Si ya existía con otras mayúsculas, se usa la que había; si estaba desactivada, se reactiva.
 */
"use client";

import { useState, type FormEvent } from "react";
import { api } from "@/lib/http";
import { agregarSectorSchema } from "@/lib/validaciones";
import { useAvisos } from "../ui/Avisos";
import { Boton } from "../ui/Boton";
import { Campo } from "../ui/Campo";
import { Modal } from "../ui/Modal";

interface Props {
  /** Se llama con el nombre tal como quedó guardado, después de crearlo. */
  onAgregado: (nombre: string) => Promise<void> | void;
}

export function AgregarSector({ onAgregado }: Props) {
  const avisos = useAvisos();
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  function cerrar() {
    setAbierto(false);
    setNombre("");
    setError("");
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const validacion = agregarSectorSchema.safeParse({ nombre });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa el nombre del sector.");
      return;
    }
    setGuardando(true);
    try {
      const sector = await api<{ nombre: string; nuevo: boolean }>("/api/sectores", { method: "POST", json: validacion.data });
      await onAgregado(sector.nombre);
      avisos.exito(sector.nuevo ? `Sector «${sector.nombre}» agregado y elegido.` : `El sector «${sector.nombre}» ya existía: quedó elegido.`);
      cerrar();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Boton variante="secundario" icono="mas" onClick={() => setAbierto(true)} className="w-full sm:w-auto">
        Agregar sector
      </Boton>
      <Modal abierto={abierto} onCerrar={cerrar} titulo="Agregar sector o zona">
        <form onSubmit={guardar} className="grid gap-5" noValidate>
          <Campo
            etiqueta="Nombre del sector"
            autoComplete="off"
            autoFocus
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setError("");
            }}
            error={error}
            ayuda="Ejemplo: Torobajo. Queda guardado para las próximas ventas de este local."
            obligatorio
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Boton variante="secundario" onClick={cerrar} disabled={guardando}>
              Cancelar
            </Boton>
            <Boton type="submit" icono="check" cargando={guardando}>
              Guardar y elegir
            </Boton>
          </div>
        </form>
      </Modal>
    </>
  );
}
