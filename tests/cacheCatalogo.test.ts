import { describe, expect, it, vi } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

function diferida<T>() {
  let resolver!: (valor: T) => void;
  const promesa = new Promise<T>((resolve) => {
    resolver = resolve;
  });
  return { promesa, resolver };
}

describe("cache del catálogo", () => {
  it("deduplica la carga pendiente y reutiliza el resultado", async () => {
    const pendiente = diferida<string[]>();
    const cargar = vi.fn(() => pendiente.promesa);
    const cache = crearCacheCatalogo(cargar);
    const primera = cache.obtener();
    const segunda = cache.obtener();

    expect(cargar).toHaveBeenCalledTimes(0);
    await Promise.resolve();
    expect(cargar).toHaveBeenCalledTimes(1);
    pendiente.resolver(["Raíz"]);
    await expect(Promise.all([primera, segunda])).resolves.toEqual([
      ["Raíz"],
      ["Raíz"],
    ]);
    await expect(cache.obtener()).resolves.toEqual(["Raíz"]);
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalidar fuerza una nueva carga", async () => {
    const cargar = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    const cache = crearCacheCatalogo(cargar);
    await expect(cache.obtener()).resolves.toBe(1);
    cache.invalidar();
    await expect(cache.obtener()).resolves.toBe(2);
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("no conserva errores y no deja que una carga anterior pise la nueva", async () => {
    const antigua = diferida<string>();
    const actual = diferida<string>();
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(antigua.promesa)
      .mockReturnValueOnce(actual.promesa);
    const cache = crearCacheCatalogo(cargar);
    const solicitudAntigua = cache.obtener();
    await Promise.resolve();
    cache.invalidar();
    const solicitudNueva = cache.obtener();
    await Promise.resolve();
    actual.resolver("nueva");
    await expect(solicitudNueva).resolves.toBe("nueva");
    antigua.resolver("antigua");
    await expect(solicitudAntigua).resolves.toBe("antigua");
    await expect(cache.obtener()).resolves.toBe("nueva");

    const falla = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("falló"))
      .mockResolvedValueOnce("recuperada");
    const cacheReintento = crearCacheCatalogo(falla);
    await expect(cacheReintento.obtener()).rejects.toThrow("falló");
    await expect(cacheReintento.obtener()).resolves.toBe("recuperada");
    expect(falla).toHaveBeenCalledTimes(2);
  });
});
