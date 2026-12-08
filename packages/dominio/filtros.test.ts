import { describe, expect, it } from "vitest";
import { serializarFiltros } from "./filtros";

describe("serializarFiltros", () => {
  it("codifica y conserva ambos filtros, incluso si están vacíos", () => {
    const parametros = new URLSearchParams(
      serializarFiltros("Raíz & Bruma", "Vanguardia"),
    );

    expect(parametros.get("nombre")).toBe("Raíz & Bruma");
    expect(parametros.get("rol")).toBe("Vanguardia");

    const vacios = new URLSearchParams(serializarFiltros("", ""));
    expect(vacios.get("nombre")).toBe("");
    expect(vacios.get("rol")).toBe("");
  });
});
