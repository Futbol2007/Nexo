"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  iniciarSesion,
  registrarUsuario,
  type Credenciales,
} from "../lib/autenticacion";
import { useSesion } from "../context/sesion";

export function AccesoForm() {
  const router = useRouter();
  const { guardarSesion, limpiarSesion } = useSesion();
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [reintento, setReintento] = useState<(() => void) | null>(null);

  async function enviar(accion = modo) {
    setCargando(true);
    setError("");
    const credenciales: Credenciales = { usuario: usuario.trim(), clave };

    try {
      const sesion =
        accion === "registro"
          ? await registrarUsuario(credenciales)
          : await iniciarSesion(credenciales);
      guardarSesion(sesion);
      router.replace("/");
    } catch (causa) {
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? causa.status
          : undefined;
      if (status === 401) limpiarSesion();
      setError(causa instanceof Error ? causa.message : String(causa));
      setReintento(() => () => void enviar(accion));
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="acceso-card superficie" aria-labelledby="titulo-acceso">
      <p className="kicker">Red segura / Acceso de agente</p>
      <h1 id="titulo-acceso">
        {modo === "login" ? "Ingresar" : "Crear cuenta"}
      </h1>
      <p className="acceso-intro">
        {modo === "login"
          ? "Conéctate para guardar tu equipo y entrar a las operaciones."
          : "Crea una cuenta de operador para formar parte de NEXO."}
      </p>
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          void enviar();
        }}
      >
        <label className="campo-formulario">
          Usuario
          <input
            autoComplete="username"
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
            required
          />
        </label>
        <label className="campo-formulario">
          Clave
          <input
            type="password"
            autoComplete={
              modo === "login" ? "current-password" : "new-password"
            }
            value={clave}
            onChange={(evento) => setClave(evento.target.value)}
            required
          />
        </label>

        <div className="acciones-operacion">
          <button type="submit" disabled={cargando}>
            {cargando
              ? modo === "login"
                ? "Ingresando…"
                : "Registrando…"
              : modo === "login"
                ? "Ingresar"
                : "Registrar cuenta"}
          </button>
          <button
            type="button"
            disabled={cargando}
            onClick={() => {
              setError("");
              setModo((actual) => (actual === "login" ? "registro" : "login"));
            }}
          >
            {modo === "login" ? "Crear una cuenta" : "Ya tengo cuenta"}
          </button>
        </div>
      </form>

      {cargando && <p role="status">Conectando con la API…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          {reintento && (
            <button type="button" disabled={cargando} onClick={reintento}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </section>
  );
}
