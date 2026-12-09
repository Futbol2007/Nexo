import { describe, expect, it } from "vitest";
import { crearPresupuesto } from "./presupuesto";

describe("presupuesto reactivo", () => {
  it("deriva el disponible al añadir y retirar costes", () => {
    const presupuesto = crearPresupuesto(100);
    presupuesto.añadir(25);
    presupuesto.añadir(30);
    expect(presupuesto.disponible.value).toBe(45);
    presupuesto.retirar(0);
    expect(presupuesto.disponible.value).toBe(70);
  });

  it("reemplaza el array y mantiene presupuestos independientes", () => {
    const primero = crearPresupuesto(100);
    const segundo = crearPresupuesto(50);
    const arrayOriginal = primero.costes.value;
    primero.añadir(20);
    expect(primero.costes.value).not.toBe(arrayOriginal);
    expect(arrayOriginal).toEqual([]);
    expect(segundo.costes.value).toEqual([]);
    expect(segundo.disponible.value).toBe(50);
  });
});
