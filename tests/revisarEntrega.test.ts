import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  revisarEntrega,
  type Evidencia,
} from "../packages/dominio/revisarEntrega";

const evidencia = (paso: number): Evidencia => ({
  paso,
  ruta: `src/paso-${paso}.ts`,
  simbolo: `paso${paso}`,
  prueba: `tests/paso-${paso}.test.ts`,
});

describe("revisarEntrega", () => {
  it("devuelve los pasos ausentes en orden", () => {
    const evidencias = Array.from({ length: 29 }, (_, indice) => evidencia(indice + 1))
      .filter(({ paso }) => paso !== 19);
    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [19],
    });
  });

  it("acepta las 29 evidencias únicas y completas e ignora pasos externos", () => {
    const evidencias = [
      ...Array.from({ length: 29 }, (_, indice) => evidencia(indice + 1)),
      evidencia(0),
      evidencia(30),
    ];
    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });
  });

  it("marca como pendientes duplicados y campos vacíos", () => {
    const evidencias = Array.from({ length: 29 }, (_, indice) => evidencia(indice + 1));
    evidencias.push(evidencia(2));
    evidencias[4] = { ...evidencias[4], simbolo: " \t " };
    expect(revisarEntrega(evidencias).faltantes).toEqual([2, 5]);
  });

  it("confirma que el índice de docs tiene los 29 registros estructurales", () => {
    const documento = readFileSync("docs/evidencias.md", "utf8");
    const filas = [...documento.matchAll(/^\|\s*(\d+)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*$/gm)];
    const evidencias = filas.map(([, paso, ruta, simbolo, prueba]) => ({
      paso: Number(paso),
      ruta: ruta.trim(),
      simbolo: simbolo.trim(),
      prueba: prueba.trim(),
    }));
    expect(evidencias).toHaveLength(29);
    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });
  });
});
