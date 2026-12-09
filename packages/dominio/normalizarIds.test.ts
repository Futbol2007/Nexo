import { describe, expect, it } from "vitest";
import { normalizarIds } from "./normalizarIds";

describe("normalizarIds", () => {
  it("conserva enteros positivos únicos y su orden", () => {
    const entrada: unknown[] = [2, "2", 0, -3, 1.5, true, 2, 9];
    const copia = [...entrada];
    expect(normalizarIds(entrada)).toEqual([2, 9]);
    expect(entrada).toEqual(copia);
  });

  it("devuelve un array vacío para entradas no array y descarta valores inválidos", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({ ids: [4] })).toEqual([]);
    expect(normalizarIds([NaN, Infinity, 0, -1, 2.25])).toEqual([]);
  });
});
