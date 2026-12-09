import { describe, expect, it } from "vitest";
import { reclutar } from "../packages/dominio/reclutar";
import type { Heroe } from "../packages/dominio/tipos";

const heroe = (id: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol: "Vanguardia",
  coste: 10,
  fuerza: 20,
  inteligencia: 20,
  velocidad: 20,
});

describe("reclutar", () => {
  it("devuelve un array nuevo al reclutar y conserva el original", () => {
    const equipo = [heroe(1)];
    const resultado = reclutar(equipo, heroe(2));
    expect(resultado).not.toBe(equipo);
    expect(resultado.map(({ id }) => id)).toEqual([1, 2]);
    expect(equipo.map(({ id }) => id)).toEqual([1]);
  });

  it("rechaza IDs duplicados y un quinto héroe", () => {
    const equipo = [heroe(1), heroe(2), heroe(3), heroe(4)];
    expect(reclutar(equipo, heroe(1))).toBe(equipo);
    expect(reclutar(equipo, heroe(5))).toBe(equipo);
  });
});
