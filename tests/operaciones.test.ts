import { afterEach, describe, expect, it, vi } from "vitest";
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
} from "../apps/web/lib/operaciones";

afterEach(() => vi.unstubAllGlobals());

const token = "token-demo";
const equipo = { nombre: "Exploradores", integrantes: [37] };
const asignacion = { equipoId: 83, misionId: 4 };

describe("operaciones REST", () => {
  it.each([
    ["listar equipos", listarEquipos, "GET", "/equipos", undefined],
    [
      "obtener equipo",
      (t: string) => obtenerEquipo(t, 83),
      "GET",
      "/equipos/83",
      undefined,
    ],
    [
      "crear equipo",
      (t: string) => crearEquipo(t, equipo),
      "POST",
      "/equipos",
      equipo,
    ],
    [
      "reemplazar equipo",
      (t: string) => reemplazarEquipo(t, 83, equipo),
      "PUT",
      "/equipos/83",
      equipo,
    ],
    [
      "actualizar equipo",
      (t: string) => actualizarEquipo(t, 83, { nombre: "Nuevo nombre" }),
      "PATCH",
      "/equipos/83",
      { nombre: "Nuevo nombre" },
    ],
    [
      "eliminar equipo",
      (t: string) => eliminarEquipo(t, 83),
      "DELETE",
      "/equipos/83",
      undefined,
    ],
    [
      "listar asignaciones",
      listarAsignaciones,
      "GET",
      "/asignaciones",
      undefined,
    ],
    [
      "obtener asignación",
      (t: string) => obtenerAsignacion(t, 9),
      "GET",
      "/asignaciones/9",
      undefined,
    ],
    [
      "crear asignación",
      (t: string) => crearAsignacion(t, asignacion),
      "POST",
      "/asignaciones",
      asignacion,
    ],
    [
      "reemplazar asignación",
      (t: string) => reemplazarAsignacion(t, 9, asignacion),
      "PUT",
      "/asignaciones/9",
      asignacion,
    ],
    [
      "actualizar asignación",
      (t: string) => actualizarAsignacion(t, 9, { misionId: 5 }),
      "PATCH",
      "/asignaciones/9",
      { misionId: 5 },
    ],
    [
      "eliminar asignación",
      (t: string) => eliminarAsignacion(t, 9),
      "DELETE",
      "/asignaciones/9",
      undefined,
    ],
  ])(
    "%s envía verbo, ruta, token y datos",
    async (_nombre, operacion, method, ruta, cuerpo) => {
      const respuesta = { confirmado: true };
      const fetchMock = vi
        .fn()
        .mockResolvedValue(
          method === "DELETE"
            ? new Response(null, { status: 204 })
            : new Response(JSON.stringify(respuesta), { status: 200 }),
        );
      vi.stubGlobal("fetch", fetchMock);

      const resultado = await operacion(token);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`${ruta.replaceAll("/", "\\/")}$`)),
        expect.objectContaining({
          method,
          headers: expect.objectContaining({
            Authorization: `Bearer ${token}`,
          }),
        }),
      );

      const [, opciones] = fetchMock.mock.calls[0];
      if (cuerpo === undefined) {
        expect(opciones.body).toBeUndefined();
      } else {
        expect(opciones.headers["Content-Type"]).toBe("application/json");
        expect(opciones.body).toBe(JSON.stringify(cuerpo));
      }
      expect(resultado).toEqual(method === "DELETE" ? undefined : respuesta);
    },
  );

  it.each([400, 401, 403, 404, 409])(
    "rechaza HTTP %i conservando status y mensaje de la API",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ mensaje: "Error de prueba" }), {
            status,
          }),
        ),
      );

      await expect(eliminarEquipo(token, 83)).rejects.toMatchObject({
        status,
        mensaje: "Error de prueba",
        message: "Error de prueba",
      });
    },
  );

  it("propaga errores de red y no intenta leer JSON para 204", async () => {
    const errorRed = new TypeError("Failed to fetch");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(errorRed));
    await expect(listarEquipos(token)).rejects.toBe(errorRed);

    const respuesta204 = new Response(null, { status: 204 });
    const json = vi.spyOn(respuesta204, "json");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta204));
    await expect(
      actualizarEquipo(token, 83, { nombre: "x" }),
    ).resolves.toBeUndefined();
    expect(json).not.toHaveBeenCalled();
  });
});
