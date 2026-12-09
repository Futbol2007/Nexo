"use client";

import { useState } from "react";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  crearEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type EntradaAsignacion,
  type EntradaEquipo,
} from "../lib/operaciones";

function leerJSON<T>(valor: string): T {
  return JSON.parse(valor) as T;
}

export function OperacionesPanel() {
  const [token, setToken] = useState("");
  const [idEquipo, setIdEquipo] = useState("83");
  const [idAsignacion, setIdAsignacion] = useState("1");
  const [datosEquipo, setDatosEquipo] = useState(
    JSON.stringify({ nombre: "Exploradores", integrantes: [37] }, null, 2),
  );
  const [datosAsignacion, setDatosAsignacion] = useState(
    JSON.stringify({ equipoId: 83, misionId: 1 }, null, 2),
  );
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState("");
  const [ultimaOperacion, setUltimaOperacion] = useState<
    (() => Promise<unknown>) | null
  >(null);

  async function ejecutar(titulo: string, operacion: () => Promise<unknown>) {
    setUltimaOperacion(() => operacion);
    setCargando(true);
    setError("");
    setResultado("");
    try {
      const datos = await operacion();
      setResultado(`${titulo}\n${JSON.stringify(datos, null, 2)}`);
    } catch (causa) {
      const mensaje = causa instanceof Error ? causa.message : String(causa);
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? ` (HTTP ${String(causa.status)})`
          : "";
      setError(`${mensaje}${status}`);
    } finally {
      setCargando(false);
    }
  }

  const idE = () => Number(idEquipo);
  const idA = () => Number(idAsignacion);
  const equipo = () => leerJSON<EntradaEquipo>(datosEquipo);
  const asignacion = () => leerJSON<EntradaAsignacion>(datosAsignacion);

  return (
    <section className="operaciones" aria-label="Operaciones REST">
      <label className="campo-formulario">
        Token de acceso
        <input
          type="password"
          value={token}
          onChange={(evento) => setToken(evento.target.value)}
          autoComplete="off"
          aria-describedby="ayuda-token"
        />
      </label>
      <p id="ayuda-token">El token se conserva solo en esta pantalla.</p>

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos</h2>
        <label className="campo-formulario">
          ID del equipo
          <input
            type="number"
            min="1"
            value={idEquipo}
            onChange={(evento) => setIdEquipo(evento.target.value)}
          />
        </label>
        <label className="campo-formulario">
          Datos del equipo (JSON)
          <textarea
            rows={5}
            value={datosEquipo}
            onChange={(evento) => setDatosEquipo(evento.target.value)}
          />
        </label>
        <div className="acciones-operacion">
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar("Lista de equipos", () => listarEquipos(token))
            }
          >
            Listar equipos
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar("Equipo", () => obtenerEquipo(token, idE()))
            }
          >
            Consultar equipo
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar("Equipo creado y lista actualizada", async () => {
                const respuesta = await crearEquipo(token, equipo());
                return { respuesta, equipos: await listarEquipos(token) };
              })
            }
          >
            Crear equipo
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Equipo reemplazado y lista actualizada",
                async () => {
                  const respuesta = await reemplazarEquipo(
                    token,
                    idE(),
                    equipo(),
                  );
                  return { respuesta, equipos: await listarEquipos(token) };
                },
              )
            }
          >
            Reemplazar equipo (PUT)
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Equipo actualizado y lista actualizada",
                async () => {
                  const respuesta = await actualizarEquipo(
                    token,
                    idE(),
                    equipo(),
                  );
                  return { respuesta, equipos: await listarEquipos(token) };
                },
              )
            }
          >
            Actualizar equipo (PATCH)
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Equipo eliminado y lista actualizada",
                async () => {
                  await eliminarEquipo(token, idE());
                  return { equipos: await listarEquipos(token) };
                },
              )
            }
          >
            Eliminar equipo
          </button>
        </div>
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones</h2>
        <label className="campo-formulario">
          ID de asignación
          <input
            type="number"
            min="1"
            value={idAsignacion}
            onChange={(evento) => setIdAsignacion(evento.target.value)}
          />
        </label>
        <label className="campo-formulario">
          Datos de la asignación (JSON)
          <textarea
            rows={5}
            value={datosAsignacion}
            onChange={(evento) => setDatosAsignacion(evento.target.value)}
          />
        </label>
        <div className="acciones-operacion">
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar("Lista de asignaciones", () =>
                listarAsignaciones(token),
              )
            }
          >
            Listar asignaciones
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar("Asignación", () => obtenerAsignacion(token, idA()))
            }
          >
            Consultar asignación
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Asignación creada y lista actualizada",
                async () => {
                  const respuesta = await crearAsignacion(token, asignacion());
                  return {
                    respuesta,
                    asignaciones: await listarAsignaciones(token),
                  };
                },
              )
            }
          >
            Crear asignación
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Asignación reemplazada y lista actualizada",
                async () => {
                  const respuesta = await reemplazarAsignacion(
                    token,
                    idA(),
                    asignacion(),
                  );
                  return {
                    respuesta,
                    asignaciones: await listarAsignaciones(token),
                  };
                },
              )
            }
          >
            Reemplazar asignación (PUT)
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Asignación actualizada y lista actualizada",
                async () => {
                  const respuesta = await actualizarAsignacion(
                    token,
                    idA(),
                    asignacion(),
                  );
                  return {
                    respuesta,
                    asignaciones: await listarAsignaciones(token),
                  };
                },
              )
            }
          >
            Actualizar asignación (PATCH)
          </button>
          <button
            type="button"
            disabled={cargando || !token}
            onClick={() =>
              void ejecutar(
                "Asignación eliminada y lista actualizada",
                async () => {
                  await eliminarAsignacion(token, idA());
                  return { asignaciones: await listarAsignaciones(token) };
                },
              )
            }
          >
            Eliminar asignación
          </button>
        </div>
      </section>

      {cargando && <p role="status">Enviando solicitud…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            disabled={cargando || !ultimaOperacion}
            onClick={() => {
              if (ultimaOperacion) {
                void ejecutar("Reintento", ultimaOperacion);
              }
            }}
          >
            Reintentar
          </button>
        </div>
      )}
      {resultado && (
        <pre className="resultado-servicio" role="status">
          {resultado}
        </pre>
      )}
    </section>
  );
}
