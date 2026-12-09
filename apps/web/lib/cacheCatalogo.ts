export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let tieneValor = false;
  let valor: T;
  let pendiente: Promise<T> | undefined;
  let version = 0;

  return {
    obtener() {
      if (tieneValor) return Promise.resolve(valor);
      if (pendiente) return pendiente;

      const versionCarga = version;
      let solicitud: Promise<T>;
      solicitud = Promise.resolve()
        .then(cargar)
        .then(
          (resultado) => {
            if (versionCarga === version && pendiente === solicitud) {
              valor = resultado;
              tieneValor = true;
              pendiente = undefined;
            }
            return resultado;
          },
          (error: unknown) => {
            if (versionCarga === version && pendiente === solicitud) {
              pendiente = undefined;
            }
            throw error;
          },
        );
      pendiente = solicitud;
      return solicitud;
    },
    invalidar() {
      version += 1;
      tieneValor = false;
      pendiente = undefined;
    },
  };
}
