"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { cerrarSesion, obtenerUsuarioActual } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, guardarSesion, limpiarSesion } = useSesion();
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
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={actual(enlace.href)}
          >
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
          <button
            type="button"
            onClick={() => void verificarSesion()}
            disabled={verificando || saliendo}
          >
            {verificando ? "Verificando…" : "Verificar sesión"}
          </button>
          <button
            type="button"
            className="boton-primario"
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
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
