import { API_NEXO } from "./config";

type ErrorGraphQL = { message?: unknown };
type RespuestaGraphQL<T> = {
  data?: T;
  errors?: ErrorGraphQL[];
};

export type Mision = {
  nombre: string;
  lugar: { nombre: string };
  heroes: { id: number; nombre: string; rol: string }[];
};

export type AsignacionInput = { equipoId: number; misionId: number };
export type Asignacion = { id: number; equipoId: number; misionId: number };

async function solicitarGraphQL<T>(
  campo: string,
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_NEXO}/graphql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  let cuerpo: RespuestaGraphQL<Record<string, T>> | undefined;
  try {
    cuerpo = (await response.json()) as RespuestaGraphQL<Record<string, T>>;
  } catch {
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
    }
    throw new Error("Respuesta GraphQL inválida");
  }

  if (!response.ok) {
    const mensaje = mensajeGraphQL(cuerpo?.errors) ?? response.statusText;
    throw Object.assign(new Error(mensaje || `Error HTTP ${response.status}`), {
      status: response.status,
    });
  }

  const mensaje = mensajeGraphQL(cuerpo?.errors);
  if (mensaje) throw new Error(mensaje);
  if (!cuerpo?.data || !(campo in cuerpo.data)) {
    throw new Error("Respuesta GraphQL sin datos");
  }
  return cuerpo.data[campo];
}

function mensajeGraphQL(errores?: ErrorGraphQL[]): string | undefined {
  const mensaje = errores?.find(
    (error) => typeof error.message === "string",
  )?.message;
  return typeof mensaje === "string" ? mensaje : undefined;
}

export async function consultarMision(id: number): Promise<Mision> {
  const query = `query ConsultarMision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar { nombre }
      heroes { id nombre rol }
    }
  }`;
  return solicitarGraphQL<Mision>("mision", query, { id });
}

export async function asignarEquipo(
  token: string,
  input: AsignacionInput,
): Promise<Asignacion> {
  const query = `mutation AsignarEquipo($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }`;
  return solicitarGraphQL<Asignacion>("asignarEquipo", query, { input }, token);
}
