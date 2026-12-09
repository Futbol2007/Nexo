import { API_NEXO } from "./config";

export type EntradaEquipo = { nombre: string; integrantes: number[] };
export type EntradaAsignacion = Record<string, unknown>;
export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

type ErrorAPI = Error & { status: number; mensaje: string };

async function solicitarJSON(
  url: string,
  token: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  datos?: unknown,
): Promise<unknown> {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(datos === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(datos === undefined ? {} : { body: JSON.stringify(datos) }),
  });

  if (!response.ok) {
    let mensaje = `Error HTTP ${response.status}`;

    try {
      const cuerpo: unknown = await response.json();
      if (typeof cuerpo === "object" && cuerpo !== null) {
        if ("mensaje" in cuerpo && typeof cuerpo.mensaje === "string") {
          mensaje = cuerpo.mensaje;
        } else if ("message" in cuerpo && typeof cuerpo.message === "string") {
          mensaje = cuerpo.message;
        } else if (
          "error" in cuerpo &&
          typeof cuerpo.error === "object" &&
          cuerpo.error !== null &&
          "mensaje" in cuerpo.error &&
          typeof cuerpo.error.mensaje === "string"
        ) {
          mensaje = cuerpo.error.mensaje;
        }
      }
    } catch {
      // Mantiene el mensaje HTTP si el error no contiene JSON válido.
    }

    throw Object.assign(new Error(mensaje), {
      status: response.status,
      mensaje,
    }) satisfies ErrorAPI;
  }

  if (method === "DELETE" || response.status === 204) return undefined;
  return response.json();
}

const coleccion = (recurso: "equipos" | "asignaciones") =>
  `${API_NEXO}/${recurso}`;

export async function listarEquipos(token: string): Promise<unknown[]> {
  return (await solicitarJSON(coleccion("equipos"), token, "GET")) as unknown[];
}

export async function obtenerEquipo(
  token: string,
  id: number,
): Promise<unknown> {
  return solicitarJSON(`${coleccion("equipos")}/${id}`, token, "GET");
}

export async function crearEquipo(
  token: string,
  datos: EntradaEquipo,
): Promise<unknown> {
  return solicitarJSON(coleccion("equipos"), token, "POST", datos);
}

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: EntradaEquipo,
): Promise<unknown> {
  return solicitarJSON(`${coleccion("equipos")}/${id}`, token, "PUT", datos);
}

export async function actualizarEquipo(
  token: string,
  id: number,
  datos: Partial<EntradaEquipo>,
): Promise<unknown> {
  return solicitarJSON(`${coleccion("equipos")}/${id}`, token, "PATCH", datos);
}

export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await solicitarJSON(`${coleccion("equipos")}/${id}`, token, "DELETE");
}

export async function listarAsignaciones(token: string): Promise<unknown[]> {
  return (await solicitarJSON(
    coleccion("asignaciones"),
    token,
    "GET",
  )) as unknown[];
}

export async function obtenerAsignacion(
  token: string,
  id: number,
): Promise<unknown> {
  return solicitarJSON(`${coleccion("asignaciones")}/${id}`, token, "GET");
}

export async function crearAsignacion(
  token: string,
  datos: EntradaAsignacion,
): Promise<unknown> {
  return solicitarJSON(coleccion("asignaciones"), token, "POST", datos);
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: EntradaAsignacion,
): Promise<unknown> {
  return solicitarJSON(
    `${coleccion("asignaciones")}/${id}`,
    token,
    "PUT",
    datos,
  );
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  datos: Partial<EntradaAsignacion>,
): Promise<unknown> {
  return solicitarJSON(
    `${coleccion("asignaciones")}/${id}`,
    token,
    "PATCH",
    datos,
  );
}

export async function eliminarAsignacion(
  token: string,
  id: number,
): Promise<void> {
  await solicitarJSON(`${coleccion("asignaciones")}/${id}`, token, "DELETE");
}

export async function crearMision(
  token: string,
  datos: EntradaMision,
): Promise<unknown> {
  return solicitarJSON(`${API_NEXO}/misiones`, token, "POST", datos);
}
