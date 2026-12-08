import { describe, expect, it } from "vitest";
import {
  equipoReducer,
  type AccionEquipo,
} from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("equipoReducer", () => {
  it("cumple las reglas del contrato de equipo", () => {
    const reducerBajoPrueba = (
      estado: number[],
      accion: { tipo: string; id?: number },
    ) => equipoReducer(estado, accion as AccionEquipo);

    expect(probarReducer(reducerBajoPrueba)).toBe(true);
  });
});
