import { afterEach, describe, expect, it, vi } from "vitest";
import { asignarEquipo, consultarMision } from "../apps/web/lib/consultas";

afterEach(() => vi.unstubAllGlobals());

describe("operaciones GraphQL", () => {
  it("consulta la misión usando variables y devuelve data.mision", async () => {
    const mision = {
      nombre: "Rescate",
      lugar: { nombre: "Sector norte" },
      heroes: [{ id: 2, nombre: "Raíz", rol: "Vanguardia" }],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(Response.json({ data: { mision } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(consultarMision(2)).resolves.toEqual(mision);
    const [url, opciones] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/graphql$/);
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(String(opciones.body)).variables).toEqual({ id: 2 });
    expect(String(JSON.parse(String(opciones.body)).query)).toContain(
      "heroes { id nombre rol }",
    );
  });

  it("envía la mutación con bearer token y rechaza errors GraphQL", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json({
          data: { asignarEquipo: { id: 9, equipoId: 83, misionId: 2 } },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      asignarEquipo("secreto", { equipoId: 83, misionId: 2 }),
    ).resolves.toEqual({ id: 9, equipoId: 83, misionId: 2 });
    const [, opciones] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(new Headers(opciones.headers).get("Authorization")).toBe(
      "Bearer secreto",
    );
    expect(JSON.parse(String(opciones.body)).variables).toEqual({
      input: { equipoId: 83, misionId: 2 },
    });

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ errors: [{ message: "Sin permiso" }] }),
        ),
    );
    await expect(consultarMision(2)).rejects.toThrow("Sin permiso");
  });
});
