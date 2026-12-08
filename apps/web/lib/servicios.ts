export type EntradaEquipo = { nombre: string; integrantes: number[] };

const BASE_API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

async function solicitarJSON(url: string, opciones: RequestInit = {}) {
  const response = await fetch(url, opciones);

  if (!response.ok) {
    let mensaje = `Error HTTP ${response.status}`;

    try {
      const cuerpo: unknown = await response.json();
      if (typeof cuerpo === "object" && cuerpo !== null) {
        if ("mensaje" in cuerpo && typeof cuerpo.mensaje === "string") {
          mensaje = cuerpo.mensaje;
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
      // Conserva el mensaje HTTP si el cuerpo de error no es JSON válido.
    }

    throw Object.assign(new Error(mensaje), {
      status: response.status,
      mensaje,
    });
  }

  return response.json();
}

export async function obtenerHeroes(pagina: number) {
  return solicitarJSON(`${BASE_API}/heroes?pagina=${pagina}`, {
    method: "GET",
  });
}

export async function obtenerHeroe(id: number) {
  return solicitarJSON(`${BASE_API}/heroes/${id}`, { method: "GET" });
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return solicitarJSON(`${BASE_API}/equipos`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
}
