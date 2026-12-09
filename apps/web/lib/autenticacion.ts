export type Credenciales = { usuario: string; clave: string };

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};

export type Sesion = {
  token: string;
  expiraEn: string;
  usuario: Usuario;
};

const API_NEXO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

async function solicitarJSON<T>(
  ruta: string,
  opciones: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_NEXO}${ruta}`, opciones);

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
      // Si la respuesta no trae JSON, usa el mensaje HTTP de respaldo.
    }

    throw Object.assign(new Error(mensaje), {
      status: response.status,
      mensaje,
    });
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function opcionesJSON(datos: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  };
}

function opcionesAutorizadas(token: string): RequestInit {
  return {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  };
}

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return solicitarJSON<Sesion>("/auth/registro", opcionesJSON(datos));
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return solicitarJSON<Sesion>("/auth/login", opcionesJSON(datos));
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return solicitarJSON<Usuario>("/auth/me", opcionesAutorizadas(token));
}

export async function cerrarSesion(token: string): Promise<void> {
  await solicitarJSON<void>("/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}
