"use client";

import { useState } from "react";
import { useSesion } from "../context/sesion";
import { crearMision, type EntradaMision } from "../lib/operaciones";

const roles = ["Vanguardia", "Control", "Soporte"];
const lugares = [
  { id: 1, nombre: "Puerto Cristal" },
  { id: 2, nombre: "Bosque Vertical" },
  { id: 3, nombre: "Distrito Orbital" },
];

export function CrearMisionForm() {
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState(1);
  const [presupuesto, setPresupuesto] = useState(100);
  const [objetivo, setObjetivo] = useState(180);
  const [rolesRequeridos, setRolesRequeridos] = useState<string[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [creada, setCreada] = useState<unknown>(null);
  const [datosReintento, setDatosReintento] = useState<EntradaMision | null>(null);

  async function enviar(datos: EntradaMision) {
    if (!sesion) {
      setError("Inicia sesión para publicar una misión.");
      return;
    }
    setCargando(true);
    setError("");
    setCreada(null);
    setDatosReintento(datos);
    try {
      setCreada(await crearMision(sesion.token, datos));
      setNombre("");
      setRolesRequeridos([]);
    } catch (causa) {
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? causa.status
          : undefined;
      if (status === 401) limpiarSesion();
      setError(
        status === 403
          ? "Acceso denegado. Solo una cuenta coordinadora puede publicar misiones."
          : causa instanceof Error
            ? causa.message
            : String(causa),
      );
    } finally {
      setCargando(false);
    }
  }

  function alternarRol(rol: string) {
    setRolesRequeridos((actuales) =>
      actuales.includes(rol)
        ? actuales.filter((actual) => actual !== rol)
        : [...actuales, rol],
    );
  }

  return (
    <section className="form-mision superficie" aria-labelledby="titulo-form-mision">
      <p className="kicker">Nueva operación</p>
      <h2 id="titulo-form-mision">Publicar misión</h2>
      <p>Define el objetivo y las condiciones para el próximo equipo de campo.</p>
      {!sesion && <p>Necesitas una sesión coordinadora para publicar.</p>}
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          void enviar({
            nombre: nombre.trim(),
            lugarId,
            presupuesto,
            objetivo,
            rolesRequeridos,
          });
        }}
      >
        <label className="campo-formulario">
          Nombre de la misión
          <input
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            minLength={3}
            maxLength={60}
            required
          />
        </label>
        <label className="campo-formulario">
          Lugar
          <select
            value={lugarId}
            onChange={(evento) => setLugarId(Number(evento.target.value))}
          >
            {lugares.map((lugar) => (
              <option key={lugar.id} value={lugar.id}>{lugar.nombre}</option>
            ))}
          </select>
        </label>
        <div className="campos-mision-numericos">
          <label className="campo-formulario">
            Presupuesto
            <input
              type="number"
              min={1}
              max={1000}
              value={presupuesto}
              onChange={(evento) => setPresupuesto(Number(evento.target.value))}
              required
            />
          </label>
          <label className="campo-formulario">
            Potencia objetivo
            <input
              type="number"
              min={1}
              max={400}
              value={objetivo}
              onChange={(evento) => setObjetivo(Number(evento.target.value))}
              required
            />
          </label>
        </div>
        <fieldset className="roles-mision">
          <legend>Roles requeridos</legend>
          {roles.map((rol) => (
            <label className="opcion-rol" key={rol}>
              <input
                type="checkbox"
                checked={rolesRequeridos.includes(rol)}
                onChange={() => alternarRol(rol)}
              />
              <span>{rol}</span>
            </label>
          ))}
        </fieldset>
        <button className="boton-primario" type="submit" disabled={cargando || !sesion}>
          {cargando ? "Publicando…" : "Publicar misión"}
        </button>
      </form>
      {cargando && <p role="status">Enviando misión a la central…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          {datosReintento && sesion && (
            <button type="button" onClick={() => void enviar(datosReintento)} disabled={cargando}>
              Reintentar
            </button>
          )}
        </div>
      )}
      {creada !== null && (
        <pre className="resultado-servicio" role="status">
          Misión publicada: {JSON.stringify(creada, null, 2)}
        </pre>
      )}
    </section>
  );
}
