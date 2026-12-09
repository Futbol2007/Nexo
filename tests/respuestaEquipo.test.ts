import { describe, expect, it } from "vitest";
import {
  esEquipo,
  interpretarEquipo,
  type Equipo,
} from "../apps/web/lib/respuestaEquipo";

const equipo: Equipo = {
  id: 83,
  usuarioId: 7,
  nombre: "Equipo norte",
  integrantes: [2, 9],
  coste: 120,
  potencia: 84,
  roles: ["Vanguardia", "Apoyo"],
};

describe("interpretar la respuesta de equipo", () => {
  it("acepta y conserva un equipo válido", () => {
    expect(esEquipo(equipo)).toBe(true);
    expect(interpretarEquipo(equipo)).toEqual({ ok: true, equipo });
  });

  it("rechaza un ID con tipo incorrecto o datos incompletos", () => {
    expect(interpretarEquipo({ ...equipo, id: "83" })).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
    expect(esEquipo(null)).toBe(false);
    expect(esEquipo({ ...equipo, integrantes: [2, "9"] })).toBe(false);
    expect(esEquipo({ ...equipo, coste: Number.POSITIVE_INFINITY })).toBe(
      false,
    );
    expect(esEquipo({ ...equipo, roles: [1] })).toBe(false);
  });
});
