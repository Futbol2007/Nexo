import { describe, expect, it } from "vitest";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario";

describe("formulario de equipo", () => {
  it("recorta el nombre y convierte todos los IDs", () => {
    const form = new FormData();
    form.set("nombre", " Equipo norte ");
    form.append("integrantes", "2");
    form.append("integrantes", "9");

    expect(leerFormulario(form)).toEqual({
      success: true,
      data: { nombre: "Equipo norte", integrantes: [2, 9] },
    });
  });

  it("rechaza cantidad incorrecta, IDs inválidos y repetidos", () => {
    expect(
      equipoSchema.safeParse({ nombre: "ABC", integrantes: [2] }).success,
    ).toBe(false);
    expect(
      equipoSchema.safeParse({ nombre: "ABC", integrantes: [2, 2] }).success,
    ).toBe(false);
    expect(
      equipoSchema.safeParse({ nombre: "ABC", integrantes: [0, 2] }).success,
    ).toBe(false);
    expect(
      equipoSchema.safeParse({ nombre: "  AB  ", integrantes: [2, 3] }).success,
    ).toBe(false);
  });
});
