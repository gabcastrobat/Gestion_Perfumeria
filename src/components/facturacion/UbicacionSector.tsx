/**
 * Botón "Usar mi ubicación" de la factura (ventas a domicilio).
 * 1. Pide la ubicación GPS del celular (el navegador pregunta el permiso la primera vez).
 * 2. El servidor averigua el barrio en el mapa.
 * 3. El vendedor confirma y el barrio queda como sector: si no existía en la lista del local,
 *    se crea (mismo camino que «Agregar sector», así no se duplica).
 * Las coordenadas no se guardan en ningún lado: solo el nombre del barrio.
 */
"use client";

import { useState } from "react";
import { api } from "@/lib/http";
import { mensajeErrorGps } from "@/lib/ubicacion";
import { Mensaje } from "../ui/Basicos";
import { useAvisos } from "../ui/Avisos";
import { Boton } from "../ui/Boton";
import { Confirmar } from "../ui/Modal";

interface Props {
  /** Se llama con el nombre del sector tal como quedó guardado. */
  onAgregado: (nombre: string) => Promise<void> | void;
}

function leerUbicacion(): Promise<GeolocationPosition> {
  return new Promise((resolver, rechazar) => {
    if (!("geolocation" in navigator)) {
      rechazar(new Error("Este navegador no permite usar la ubicación. Elige el sector de la lista."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolver, (error) => rechazar(new Error(mensajeErrorGps(error.code))), {
      enableHighAccuracy: true,
      timeout: 15_000,
      // Una ubicación de hace menos de un minuto sirve (misma casa del cliente)
      maximumAge: 60_000,
    });
  });
}

export function UbicacionSector({ onAgregado }: Props) {
  const avisos = useAvisos();
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [barrio, setBarrio] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function buscar() {
    setError("");
    setBuscando(true);
    try {
      const { coords } = await leerUbicacion();
      const params = new URLSearchParams({ lat: coords.latitude.toFixed(6), lon: coords.longitude.toFixed(6) });
      const respuesta = await api<{ barrio: string }>(`/api/ubicacion/barrio?${params}`);
      setBarrio(respuesta.barrio);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBuscando(false);
    }
  }

  async function usarBarrio() {
    if (!barrio) return;
    setGuardando(true);
    try {
      const sector = await api<{ nombre: string; nuevo: boolean }>("/api/sectores", { method: "POST", json: { nombre: barrio } });
      await onAgregado(sector.nombre);
      avisos.exito(sector.nuevo ? `Barrio «${sector.nombre}» agregado como sector y elegido.` : `Sector «${sector.nombre}» elegido.`);
      setBarrio(null);
    } catch (e) {
      setError((e as Error).message);
      setBarrio(null);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Boton variante="secundario" icono="sector" onClick={buscar} cargando={buscando} className="w-full sm:w-auto">
        {buscando ? "Buscando tu ubicación…" : "Usar mi ubicación"}
      </Boton>
      {error && (
        // En fila con «Agregar sector»: el mensaje baja a su propia línea, al final
        <div className="order-last basis-full">
          <Mensaje tono="alerta">{error}</Mensaje>
        </div>
      )}
      <Confirmar
        abierto={barrio !== null}
        titulo="Barrio detectado"
        mensaje={
          <>
            <p>
              Estás en el barrio <strong>{barrio}</strong>.
            </p>
            <p className="mt-2">¿Quieres usarlo como sector de esta factura? Si no está en la lista, se agrega.</p>
          </>
        }
        textoConfirmar={`Usar «${barrio ?? ""}»`}
        textoCancelar="No, elegir de la lista"
        cargando={guardando}
        onConfirmar={usarBarrio}
        onCerrar={() => setBarrio(null)}
      />
    </>
  );
}
