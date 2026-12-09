import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cerrarSesion,
  iniciarSesion,
  obtenerUsuarioActual,
  registrarUsuario,
} from "../apps/web/lib/autenticacion";
import { obtenerEquipo } from "../apps/web/lib/operaciones";

afterEach(() => vi.unstubAllGlobals());

const credenciales = { usuario: "samuel", clave: "clave-demo" };
const sesion = {
  token: "token-demo",
  expiraEn: "2027-01-01T00:00:00.000Z",
  usuario: { id: 1, usuario: "samuel", rol: "operador" as const },
};

describe("servicios de autenticación", () => {
  it.each([
    ["registro", registrarUsuario, "/auth/registro"],
    ["login", iniciarSesion, "/auth/login"],
  ])(
    "%s envía credenciales y devuelve la sesión",
    async (_nombre, metodo, ruta) => {
      const fetchMock = vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify(sesion), { status: 201 }),
        );
      vi.stubGlobal("fetch", fetchMock);

      await expect(metodo(credenciales)).resolves.toEqual(sesion);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(new RegExp(`${ruta}$`)),
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credenciales),
        }),
      );
    },
  );

  it("consulta /auth/me con el Bearer token", async () => {
    const usuario = sesion.usuario;
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(usuario), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(obtenerUsuarioActual(sesion.token)).resolves.toEqual(usuario);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/me$/),
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: `Bearer ${sesion.token}` },
      }),
    );
  });

  it("cierra sesión con POST autorizado sin leer JSON de 204", async () => {
    const respuesta = new Response(null, { status: 204 });
    const json = vi.spyOn(respuesta, "json");
    const fetchMock = vi.fn().mockResolvedValue(respuesta);
    vi.stubGlobal("fetch", fetchMock);

    await expect(cerrarSesion(sesion.token)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/logout$/),
      expect.objectContaining({
        method: "POST",
        headers: { Authorization: `Bearer ${sesion.token}` },
      }),
    );
    expect(json).not.toHaveBeenCalled();
  });

  it("rechaza HTTP conservando status y mensaje de la API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ mensaje: "Credenciales incorrectas" }), {
          status: 401,
        }),
      ),
    );

    await expect(iniciarSesion(credenciales)).rejects.toMatchObject({
      status: 401,
      mensaje: "Credenciales incorrectas",
      message: "Credenciales incorrectas",
    });
  });

  it("propaga errores de red y un token cerrado ya no accede a equipos", async () => {
    const errorRed = new TypeError("Failed to fetch");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(errorRed));
    await expect(obtenerUsuarioActual(sesion.token)).rejects.toBe(errorRed);

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ mensaje: "Token revocado" }), {
          status: 401,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await cerrarSesion(sesion.token);
    await expect(obtenerEquipo(sesion.token, 83)).rejects.toMatchObject({
      status: 401,
      mensaje: "Token revocado",
    });
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      headers: { Authorization: `Bearer ${sesion.token}` },
    });
  });
});
