export type EntradaEquipo = { nombre: string; integrantes: number[] };
import { API_NEXO } from "./config";
import { misionCatalogoSchema, type MisionCatalogo } from "./catalogoTipos";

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
  return solicitarJSON(`${API_NEXO}/heroes?pagina=${pagina}`, {
    method: "GET",
  });
}

export async function obtenerHeroe(id: number) {
  return solicitarJSON(`${API_NEXO}/heroes/${id}`, { method: "GET" });
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return solicitarJSON(`${API_NEXO}/equipos`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
}

export async function listarMisiones(token: string): Promise<MisionCatalogo[]> {
  const misiones: MisionCatalogo[] = [];
  let pagina = 1;
  let haySiguiente = true;

  while (haySiguiente) {
    const respuesta: unknown = await solicitarJSON(
      `${API_NEXO}/misiones?pagina=${pagina}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (typeof respuesta !== "object" || respuesta === null || !("results" in respuesta) || !("next" in respuesta)) {
      throw new Error("La API devolvió una página de misiones inválida.");
    }

    const resultados = respuesta.results;
    if (!Array.isArray(resultados) || !resultados.every((mision) => misionCatalogoSchema.safeParse(mision).success)) {
      throw new Error("La API devolvió misiones con formato inválido.");
    }

    misiones.push(...resultados.map((mision) => misionCatalogoSchema.parse(mision)));
    haySiguiente = respuesta.next !== null;
    pagina += 1;
  }

  return misiones;
}
