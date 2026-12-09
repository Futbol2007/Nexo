import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { mediaEstadisticas } from "../packages/dominio/resumir";

describe("potencia WASM y fallback JavaScript", () => {
  it("produce medias sin redondear y mantiene paridad", async () => {
    const binario = await readFile(
      new URL("../labs/vite/public/potencia.wasm", import.meta.url),
    );
    const { instance } = await WebAssembly.instantiate(binario);
    const mediaWasm = instance.exports.media as (
      fuerza: number,
      inteligencia: number,
      velocidad: number,
    ) => number;

    expect(mediaWasm(60, 61, 61)).toBeCloseTo(60.6666666667);
    expect(mediaWasm(0, 0, 0)).toBe(0);
    for (const valores of [
      [60, 61, 61],
      [0, 0, 0],
      [12.5, 8.25, 21.75],
    ]) {
      expect(mediaWasm(...(valores as [number, number, number]))).toBeCloseTo(
        mediaEstadisticas(...(valores as [number, number, number])),
      );
    }
  });
});
