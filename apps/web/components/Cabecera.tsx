"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { cerrarSesion, obtenerUsuarioActual } from "../lib/autenticacion";

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, guardarSesion, limpiarSesion } = useSesion();
  const { ids } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");
  const [errorVerificacion, setErrorVerificacion] = useState("");
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function salir() {
    if (!sesion) return;
    setSaliendo(true);
    setErrorSalida("");
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
    } catch (causa) {
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? causa.status
          : undefined;
      if (status === 401) {
        limpiarSesion();
      } else {
        setErrorSalida(causa instanceof Error ? causa.message : String(causa));
      }
    } finally {
      setSaliendo(false);
    }
  }

  async function verificarSesion() {
    if (!sesion) return;
    setVerificando(true);
    setErrorVerificacion("");
    try {
      const usuario = await obtenerUsuarioActual(sesion.token);
      guardarSesion({ ...sesion, usuario });
    } catch (causa) {
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? causa.status
          : undefined;
      if (status === 401) {
        limpiarSesion();
      } else {
        setErrorVerificacion(
          causa instanceof Error ? causa.message : String(causa),
        );
      }
    } finally {
      setVerificando(false);
    }
  }

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca" aria-label="NEXO Operations Network, inicio">
        <span className="marca-simbolo" aria-hidden="true">N</span>
        <span className="marca-texto">
          <strong>NEXO</strong>
          <small>Operations Network</small>
        </span>
      </Link>
      <nav aria-label="Principal" className="navegacion-principal">
        <Link href="/" aria-current={actual("/")}>Campaña</Link>
        <Link href="/formacion/1" aria-current={ruta.startsWith("/formacion") ? "page" : undefined}>
          Sala de mando <span className="contador-equipo">{ids.length}</span>
        </Link>
        <a href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo" target="_blank" rel="noreferrer">
          El reto <span aria-hidden="true">↗</span>
        </a>
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      <div className="cabecera-derecha">
        <span className="estado-central"><span aria-hidden="true" /> Central en línea</span>
      {sesion ? (
        <div className="sesion-app">
          <button type="button" className="sesion-usuario" onClick={() => void verificarSesion()} disabled={verificando || saliendo}>
            <span className="sesion-avatar" aria-hidden="true">{sesion.usuario.usuario.slice(0, 1).toUpperCase()}</span>
            <span>{verificando ? "Verificando…" : sesion.usuario.usuario}</span>
          </button>
          <button
            type="button"
            className="boton-sesion"
            onClick={() => void salir()}
            disabled={saliendo || verificando}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {errorVerificacion && (
            <span role="alert">No se pudo verificar: {errorVerificacion}</span>
          )}
          {errorSalida && (
            <span role="alert">
              {errorSalida}{" "}
              <button
                type="button"
                disabled={saliendo}
                onClick={() => void salir()}
              >
                Reintentar salida
              </button>
            </span>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-sesion">
          Ingresar
        </Link>
      )}
      </div>
    </header>
  );
}
